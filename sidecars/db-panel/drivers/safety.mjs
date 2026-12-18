/**
 * safety.mjs — SQL / MongoDB / Redis 查询安全分类器与只读护栏
 */

const ALWAYS_BLOCKED_SQL = [
  { re: /\bDROP\s+(?:DATABASE|SCHEMA)\b/i, reason: "禁止执行 DROP DATABASE / DROP SCHEMA" },
  { re: /\bSHUTDOWN\b/i, reason: "禁止执行 SHUTDOWN" },
  { re: /\bINTO\s+(?:OUTFILE|DUMPFILE)\b/i, reason: "禁止导出到服务端本地文件 (INTO OUTFILE / DUMPFILE)" },
  { re: /\bLOAD\s+DATA\b/i, reason: "禁止执行 LOAD DATA" },
  { re: /\bLOAD_FILE\s*\(/i, reason: "禁止调用 LOAD_FILE()" },
  { re: /\bCOPY\b[\s\S]*\bPROGRAM\b/i, reason: "禁止执行 COPY ... PROGRAM" },
  { re: /\bATTACH\s+DATABASE\b/i, reason: "禁止执行 ATTACH DATABASE" },
  { re: /\bDETACH\s+DATABASE\b/i, reason: "禁止执行 DETACH DATABASE" },
];

const SAFE_READ_PRAGMAS = new Set([
  "TABLE_INFO",
  "TABLE_XINFO",
  "INDEX_LIST",
  "INDEX_INFO",
  "INDEX_XINFO",
  "FOREIGN_KEY_LIST",
  "DATABASE_LIST",
  "COMPILE_OPTIONS",
  "ENCODING",
  "PAGE_SIZE",
  "PAGE_COUNT",
  "FREELIST_COUNT",
  "SCHEMA_VERSION",
  "USER_VERSION",
  "INTEGRITY_CHECK",
  "QUICK_CHECK",
  "COLLATION_LIST",
  "FUNCTION_LIST",
  "MODULE_LIST",
]);

const READ_ONLY_VERBS = new Set([
  "SELECT",
  "SHOW",
  "DESCRIBE",
  "DESC",
  "EXPLAIN",
  "PRAGMA",
  "TABLE",
  "VALUES",
]);

const WRITE_VERBS = new Set([
  "INSERT",
  "UPDATE",
  "DELETE",
  "REPLACE",
  "MERGE",
  "UPSERT",
  "CREATE",
  "ALTER",
  "DROP",
  "TRUNCATE",
  "RENAME",
  "VACUUM",
  "REINDEX",
  "ANALYZE",
  "GRANT",
  "REVOKE",
  "CALL",
  "EXEC",
  "EXECUTE",
  "DO",
  "SET",
  "LOCK",
  "UNLOCK",
  "BEGIN",
  "START",
  "COMMIT",
  "ROLLBACK",
  "SAVEPOINT",
]);

const MUTATING_KEYWORDS_RE = /\b(INSERT|UPDATE|DELETE|REPLACE|MERGE|UPSERT|CREATE|ALTER|DROP|TRUNCATE|RENAME|GRANT|REVOKE|COPY|VACUUM|REINDEX|ATTACH|DETACH|CALL)\b/i;

/**
 * 将 SQL 中的字符串字面量、引号标识符与注释剥离为空格占位，
 * 保留顶层语法结构以便安全拆分多语句与提取关键字。
 */
export function stripSqlLiteralsAndComments(sql) {
  const src = String(sql || "");
  let out = "";
  let i = 0;
  const n = src.length;

  while (i < n) {
    const ch = src[i];
    const next = src[i + 1];

    // 行注释 -- ...
    if (ch === "-" && next === "-") {
      i += 2;
      while (i < n && src[i] !== "\n") i++;
      out += " ";
      continue;
    }

    // MySQL 行注释 # ...
    if (ch === "#") {
      i += 1;
      while (i < n && src[i] !== "\n") i++;
      out += " ";
      continue;
    }

    // 块注释 /* ... */
    if (ch === "/" && next === "*") {
      i += 2;
      while (i < n && !(src[i] === "*" && src[i + 1] === "/")) i++;
      i += 2;
      out += " ";
      continue;
    }

    // PostgreSQL dollar-quoted string $tag$...$tag$
    if (ch === "$") {
      const m = src.slice(i).match(/^\$([A-Za-z_][A-Za-z0-9_]*)?\$/);
      if (m) {
        const tag = m[0];
        const endIdx = src.indexOf(tag, i + tag.length);
        if (endIdx !== -1) {
          i = endIdx + tag.length;
          out += " '' ";
          continue;
        }
      }
    }

    // 单引号 / 双引号 / 反引号
    if (ch === "'" || ch === '"' || ch === "`") {
      const quote = ch;
      i++;
      while (i < n) {
        if (src[i] === "\\" && quote !== '"' && i + 1 < n) {
          i += 2;
          continue;
        }
        if (src[i] === quote) {
          if (src[i + 1] === quote) {
            i += 2;
            continue;
          }
          i++;
          break;
        }
        i++;
      }
      out += quote === "'" ? " '' " : " ident ";
      continue;
    }

    out += ch;
    i++;
  }
  return out;
}

/**
 * 在剥离字面量与注释后的 SQL 上统计有效顶层语句。
 */
export function splitSqlStatements(sql) {
  const raw = String(sql || "");
  const clean = stripSqlLiteralsAndComments(raw);
  const parts = clean.split(";").map((s) => s.trim()).filter(Boolean);
  return parts;
}

export function validateSqlQuery(sql, { readOnly = true, allowWrite = false, dialect = "sql" } = {}) {
  const trimmed = String(sql || "").trim();
  if (!trimmed) {
    return { allowed: false, code: "EMPTY", error: "请输入查询语句" };
  }
  if (trimmed.includes("\0")) {
    return { allowed: false, code: "INVALID", error: "查询语句不能包含 NUL 字符" };
  }

  const statements = splitSqlStatements(trimmed);
  if (statements.length === 0) {
    return { allowed: false, code: "EMPTY", error: "未检测到有效 SQL 语句" };
  }
  if (statements.length > 1) {
    return { allowed: false, code: "MULTI_STATEMENT", error: "安全策略限制：每次仅允许执行单条 SQL 语句" };
  }

  const clean = statements[0];
  for (const rule of ALWAYS_BLOCKED_SQL) {
    if (rule.re.test(clean)) {
      return { allowed: false, code: "BLOCKED", error: rule.reason };
    }
  }

  const firstMatch = clean.match(/^\s*\(*\s*([A-Za-z_]+)/);
  const verb = firstMatch ? firstMatch[1].toUpperCase() : "";

  if (verb === "PRAGMA") {
    if (dialect !== "sqlite") {
      return { allowed: false, code: "READ_ONLY", error: "仅 SQLite 支持 PRAGMA 语句" };
    }
    if (clean.includes("=")) {
      if (readOnly) {
        return { allowed: false, code: "READ_ONLY", error: "只读模式下禁止修改 PRAGMA 设置" };
      }
      if (!allowWrite) {
        return {
          allowed: false,
          needsConfirmation: true,
          riskLevel: "medium",
          summary: "修改 SQLite PRAGMA 配置",
          warning: "该语句包含赋值操作，可能改变数据库运行行为。",
        };
      }
      return { allowed: true, isReadOnly: false, verb };
    }
    const pm = clean.match(/^\s*PRAGMA\s+(?:[A-Za-z0-9_]+\s*\.\s*)?([A-Za-z_][A-Za-z0-9_]*)/i);
    const pragmaName = pm ? pm[1].toUpperCase() : "";
    if (!SAFE_READ_PRAGMAS.has(pragmaName)) {
      return { allowed: false, code: "READ_ONLY", error: `不允许的 PRAGMA: ${pragmaName || "未知"}` };
    }
    return { allowed: true, isReadOnly: true, verb };
  }

  if (verb === "WITH") {
    if (MUTATING_KEYWORDS_RE.test(clean)) {
      if (readOnly) {
        return { allowed: false, code: "READ_ONLY", error: "只读模式下禁止在 CTE (WITH) 中包含写入或 DDL 操作" };
      }
      if (!allowWrite) {
        return {
          allowed: false,
          needsConfirmation: true,
          riskLevel: "medium",
          summary: "执行包含修改操作的 CTE 查询",
          warning: "该 WITH 语句包含写入/DDL 关键字，请确认后再执行。",
        };
      }
      return { allowed: true, isReadOnly: false, verb };
    }
    return { allowed: true, isReadOnly: true, verb };
  }

  if (verb === "EXPLAIN") {
    // 防止 EXPLAIN ANALYZE DELETE / UPDATE 等副作用
    const afterExplain = clean.replace(/^\s*EXPLAIN(?:\s+(?:QUERY\s+PLAN|ANALYZE|VERBOSE|COSTS|BUFFERS|FORMAT\s+\S+))*\s+/i, "");
    if (MUTATING_KEYWORDS_RE.test(afterExplain)) {
      return { allowed: false, code: "READ_ONLY", error: "禁止对写入或 DDL 语句执行 EXPLAIN" };
    }
    return { allowed: true, isReadOnly: true, verb };
  }

  if (READ_ONLY_VERBS.has(verb)) {
    if (verb === "SELECT" && /\bSELECT\b[\s\S]*\bINTO\b/i.test(clean) && dialect !== "mysql") {
      if (readOnly) {
        return { allowed: false, code: "READ_ONLY", error: "只读模式下禁止 SELECT INTO 创建新表" };
      }
    }
    return { allowed: true, isReadOnly: true, verb };
  }

  if (WRITE_VERBS.has(verb) || verb) {
    if (readOnly) {
      return {
        allowed: false,
        code: "READ_ONLY",
        error: `当前连接为只读模式，已拦截 ${verb || "该"} 操作；如需执行写入，请在连接配置中关闭「只读保护」`,
      };
    }

    const noWhere = (verb === "DELETE" || verb === "UPDATE") && !/\bWHERE\b/i.test(clean);
    const highRisk = verb === "DROP" || verb === "TRUNCATE" || noWhere;

    if (!allowWrite) {
      const warning = noWhere
        ? `${verb} 语句缺少 WHERE 条件，将影响整张表！`
        : verb === "DROP" || verb === "TRUNCATE"
          ? `高危 ${verb} 操作会永久移除表结构或清空全表数据！`
          : `该 ${verb} 操作将修改数据库内容。`;
      return {
        allowed: false,
        needsConfirmation: true,
        riskLevel: highRisk ? "high" : "medium",
        summary: `受控执行 ${verb} 语句`,
        warning,
      };
    }

    return { allowed: true, isReadOnly: false, verb };
  }

  return { allowed: false, code: "UNSUPPORTED", error: "无法识别的 SQL 语句类型" };
}

export function validateSafeWhereClause(where) {
  const raw = String(where || "").trim();
  if (!raw) return "";
  if (raw.length > 2000) throw new Error("WHERE 过滤条件过长（最多 2000 字符）");
  if (raw.includes("\0")) throw new Error("WHERE 过滤条件包含非法字符");
  const clean = stripSqlLiteralsAndComments(raw);
  if (clean.includes(";")) throw new Error("WHERE 条件中不允许包含分号 ;");
  if (/\b(UNION|INTO\s+OUTFILE|INTO\s+DUMPFILE|LOAD_FILE|SLEEP|BENCHMARK|PG_SLEEP)\b/i.test(clean)) {
    throw new Error("WHERE 条件包含不允许的关键字");
  }
  if (MUTATING_KEYWORDS_RE.test(clean)) {
    throw new Error("WHERE 条件不能包含写入或 DDL 操作");
  }
  return raw;
}

/* ---------------- MongoDB 安全检查 ---------------- */
const MONGO_READ_OPS = new Set(["find", "aggregate", "count", "countdocuments", "distinct", "indexes", "stats", "listcollections"]);
const MONGO_WRITE_OPS = new Set(["insertone", "insertmany", "updateone", "updatemany", "deleteone", "deletemany", "replaceone"]);
const MONGO_BLOCKED_OPS = new Set(["drop", "dropdatabase", "dropcollection", "dropindexes", "eval"]);
const FORBIDDEN_MONGO_KEYS = new Set(["$where", "$function", "$accumulator"]);

function scanMongoOperators(obj, { allowOutMerge = false } = {}) {
  if (!obj || typeof obj !== "object") return null;
  if (Array.isArray(obj)) {
    for (const item of obj) {
      const hit = scanMongoOperators(item, { allowOutMerge });
      if (hit) return hit;
    }
    return null;
  }
  for (const [k, v] of Object.entries(obj)) {
    if (FORBIDDEN_MONGO_KEYS.has(k)) {
      return `禁止使用服务端 JS 操作符 ${k}`;
    }
    if (!allowOutMerge && (k === "$out" || k === "$merge")) {
      return `只读模式下禁止在聚合管道中使用 ${k}`;
    }
    const hit = scanMongoOperators(v, { allowOutMerge });
    if (hit) return hit;
  }
  return null;
}

export function parseAndValidateMongoQuery(rawInput, { readOnly = true, allowWrite = false } = {}) {
  const text = String(rawInput || "").trim();
  if (!text) return { allowed: false, error: "请输入 MongoDB JSON 查询指令" };

  let parsed;
  try {
    parsed = JSON.parse(text);
  } catch (err) {
    return { allowed: false, error: `MongoDB 查询必须是合法 JSON 格式: ${err.message}` };
  }

  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    return { allowed: false, error: 'MongoDB 查询必须是 JSON 对象，例如 {"collection":"users","op":"find","filter":{},"limit":50}' };
  }

  const op = String(parsed.op || "find").trim().toLowerCase();
  const collection = parsed.collection ? String(parsed.collection).trim() : "";

  if (MONGO_BLOCKED_OPS.has(op)) {
    return { allowed: false, error: `安全策略禁止在控制台执行 ${parsed.op}` };
  }
  if (op !== "listcollections" && !collection) {
    return { allowed: false, error: "缺少 collection 字段" };
  }

  const opErr = scanMongoOperators(parsed, { allowOutMerge: !readOnly && allowWrite });
  if (opErr) {
    return { allowed: false, error: opErr };
  }

  if (MONGO_READ_OPS.has(op)) {
    return { allowed: true, isReadOnly: true, query: { ...parsed, op, collection } };
  }

  if (MONGO_WRITE_OPS.has(op)) {
    if (readOnly) {
      return { allowed: false, error: `当前连接为只读模式，已拦截 MongoDB ${parsed.op} 写入操作` };
    }
    if (!allowWrite) {
      return {
        allowed: false,
        needsConfirmation: true,
        riskLevel: op.startsWith("delete") ? "high" : "medium",
        summary: `受控执行 MongoDB ${parsed.op} (${collection})`,
        warning: `该操作将修改集合 ${collection} 的数据。`,
      };
    }
    return { allowed: true, isReadOnly: false, query: { ...parsed, op, collection } };
  }

  return { allowed: false, error: `不支持的 MongoDB 操作: ${parsed.op}` };
}

/* ---------------- Redis 安全检查 ---------------- */
const REDIS_READ_CMDS = new Set([
  "PING", "ECHO", "DBSIZE", "INFO", "TIME", "TYPE", "TTL", "PTTL", "EXISTS",
  "GET", "MGET", "STRLEN", "GETRANGE",
  "HGET", "HMGET", "HGETALL", "HKEYS", "HVALS", "HLEN", "HEXISTS", "HSCAN",
  "LLEN", "LRANGE", "LINDEX",
  "SCARD", "SMEMBERS", "SISMEMBER", "SSCAN",
  "ZCARD", "ZRANGE", "ZREVRANGE", "ZRANGEBYSCORE", "ZREVRANGEBYSCORE", "ZSCORE", "ZCOUNT", "ZSCAN",
  "XLEN", "XRANGE", "XREVRANGE", "XINFO",
  "SCAN", "KEYS", "OBJECT", "MEMORY", "CLIENT",
]);

const REDIS_WRITE_CMDS = new Set([
  "SET", "SETEX", "PSETEX", "SETNX", "EXPIRE", "PEXPIRE", "PERSIST",
  "HSET", "HMSET", "HDEL",
  "LPUSH", "RPUSH", "LSET",
  "SADD", "SREM",
  "ZADD", "ZREM",
  "DEL", "UNLINK",
]);

const REDIS_BLOCKED_CMDS = new Set([
  "FLUSHALL", "FLUSHDB", "SHUTDOWN", "SAVE", "BGSAVE", "BGREWRITEAOF",
  "SLAVEOF", "REPLICAOF", "DEBUG", "EVAL", "EVALSHA", "EVAL_RO", "EVALSHA_RO",
  "FUNCTION", "SCRIPT", "MODULE", "ACL", "MIGRATE", "RESTORE", "SWAPDB", "RENAME", "RENAMENX",
]);

export function tokenizeRedisCommand(input) {
  const src = String(input || "").trim();
  const tokens = [];
  let i = 0;
  while (i < src.length) {
    while (i < src.length && /\s/.test(src[i])) i++;
    if (i >= src.length) break;
    const quote = src[i] === '"' || src[i] === "'" ? src[i] : "";
    if (quote) {
      i++;
      let tok = "";
      while (i < src.length && src[i] !== quote) {
        if (src[i] === "\\" && i + 1 < src.length) {
          i++;
          tok += src[i++];
        } else {
          tok += src[i++];
        }
      }
      if (i >= src.length) throw new Error("Redis 命令引号未闭合");
      i++;
      tokens.push(tok);
    } else {
      let tok = "";
      while (i < src.length && !/\s/.test(src[i])) {
        tok += src[i++];
      }
      tokens.push(tok);
    }
  }
  return tokens;
}

export function validateRedisCommand(rawInput, { readOnly = true, allowWrite = false } = {}) {
  let tokens;
  try {
    tokens = tokenizeRedisCommand(rawInput);
  } catch (err) {
    return { allowed: false, error: err.message };
  }
  if (tokens.length === 0) return { allowed: false, error: "请输入 Redis 命令" };

  const cmd = tokens[0].toUpperCase();
  const sub = (tokens[1] || "").toUpperCase();

  if (REDIS_BLOCKED_CMDS.has(cmd)) {
    return { allowed: false, error: `安全策略禁止执行高危 Redis 命令: ${cmd}` };
  }

  if (cmd === "CONFIG") {
    if (sub === "GET") return { allowed: true, isReadOnly: true, cmd, args: tokens.slice(1) };
    return { allowed: false, error: "仅允许只读命令 CONFIG GET" };
  }
  if (cmd === "CLIENT" && sub !== "LIST" && sub !== "INFO") {
    return { allowed: false, error: "仅允许只读命令 CLIENT LIST / CLIENT INFO" };
  }
  if (cmd === "MEMORY" && sub !== "USAGE" && sub !== "STATS") {
    return { allowed: false, error: "仅允许只读命令 MEMORY USAGE / MEMORY STATS" };
  }
  if (cmd === "OBJECT" && !["ENCODING", "REFCOUNT", "IDLETIME", "FREQ"].includes(sub)) {
    return { allowed: false, error: "仅允许只读 OBJECT 子命令" };
  }

  if (REDIS_READ_CMDS.has(cmd)) {
    return { allowed: true, isReadOnly: true, cmd, args: tokens.slice(1) };
  }

  if (REDIS_WRITE_CMDS.has(cmd)) {
    if (readOnly) {
      return { allowed: false, error: `当前连接为只读模式，已拦截 Redis ${cmd} 写入命令` };
    }
    if (!allowWrite) {
      return {
        allowed: false,
        needsConfirmation: true,
        riskLevel: cmd === "DEL" || cmd === "UNLINK" ? "high" : "medium",
        summary: `受控执行 Redis ${cmd} 命令`,
        warning: `该命令将修改或删除 Redis 键值数据。`,
      };
    }
    return { allowed: true, isReadOnly: false, cmd, args: tokens.slice(1) };
  }

  return { allowed: false, error: `未纳入安全白名单的 Redis 命令: ${cmd}` };
}

const SAFE_COL_TYPE_RE = /^[A-Za-z][A-Za-z0-9_\s(),.'"-]{0,120}$/;

export function validateColumnType(typeStr) {
  const s = String(typeStr || "").trim();
  if (!s) throw new Error("请指定字段数据类型");
  if (!SAFE_COL_TYPE_RE.test(s)) {
    throw new Error(`非法或不支持的数据类型表达式: ${s}`);
  }
  if (/;|--|\/\*|\*\/|\b(?:DROP|DELETE|TRUNCATE|INSERT|UPDATE|UNION|INTO\s+OUTFILE)\b/i.test(s)) {
    throw new Error(`数据类型包含危险语法: ${s}`);
  }
  return s;
}

export function formatSqlDefaultLiteral(val, dialect = "sqlite") {
  if (val === null) return "NULL";
  const s = String(val).trim();
  if (!s || /^null$/i.test(s)) return "NULL";
  if (/^(?:CURRENT_TIMESTAMP(?:\(\d*\))?|CURRENT_DATE|CURRENT_TIME|NOW\(\)|TRUE|FALSE)$/i.test(s)) {
    return s.toUpperCase();
  }
  if (/^-?\d+(?:\.\d+)?$/.test(s)) return s;
  if (dialect === "sqlite" && /^\(.*\)$/.test(s) && !/[;"']/.test(s)) return s;
  return `'${s.replace(/'/g, "''")}'`;
}
