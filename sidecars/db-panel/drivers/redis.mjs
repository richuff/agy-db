/**
 * redis.mjs — 基于 ioredis 的 Redis 键值浏览与安全命令控制台驱动
 */
import Redis from "ioredis";
import { validateRedisCommand } from "./safety.mjs";
import { serializeValue, clampPage, clampPageSize } from "./utils.mjs";

const clientCache = new Map();

async function getClient(conn, dbIndex) {
  const db = Number.isInteger(Number(dbIndex)) ? Number(dbIndex) : (Number(conn.database) || 0);
  const key = JSON.stringify({
    id: conn.id || conn.name,
    host: conn.host || "127.0.0.1",
    port: Number(conn.port) || 6379,
    username: conn.user || "",
    password: conn.password || "",
    uri: conn.uri || "",
    db,
    ssl: !!conn.ssl,
  });
  let entry = clientCache.get(key);
  if (entry && entry.client.status !== "end" && entry.client.status !== "close") {
    entry.lastUsed = Date.now();
    return entry.client;
  }
  if (entry) {
    clientCache.delete(key);
    try { entry.client.disconnect(); } catch {}
  }
  const opts = {
    db,
    connectTimeout: 8000,
    maxRetriesPerRequest: 1,
    lazyConnect: true,
    enableReadyCheck: true,
    retryStrategy: () => null,
    ...(conn.ssl ? { tls: { rejectUnauthorized: false } } : {}),
  };
  const client = conn.uri
    ? new Redis(conn.uri, opts)
    : new Redis({
        host: conn.host || "127.0.0.1",
        port: Number(conn.port) || 6379,
        username: conn.user || undefined,
        password: conn.password || undefined,
        ...opts,
      });
  let lastError = null;
  client.on("error", (err) => { lastError = err; });
  client.on("end", () => {
    if (clientCache.get(key)?.client === client) clientCache.delete(key);
  });
  try {
    await client.connect();
  } catch (err) {
    try { client.disconnect(); } catch {}
    throw lastError || err;
  }
  entry = { client, connId: conn.id || conn.name, lastUsed: Date.now() };
  clientCache.set(key, entry);
  return client;
}

export async function closeConnections(connId) {
  for (const [key, entry] of [...clientCache.entries()]) {
    if (!connId || entry.connId === connId) {
      clientCache.delete(key);
      try { entry.client.disconnect(); } catch {}
    }
  }
}

export async function testConnection(conn) {
  const started = Date.now();
  const client = await getClient(conn, conn.database || 0);
  const pong = await client.ping();
  const info = await client.info("server");
  const verMatch = info.match(/^redis_version:([^\r\n]+)/m);
  const size = await client.dbsize();
  return {
    ok: pong === "PONG" || !!pong,
    version: `Redis ${verMatch ? verMatch[1] : ""}`.trim(),
    latencyMs: Date.now() - started,
    summary: `DB ${Number(conn.database) || 0} · ${size} keys`,
  };
}

export async function listDatabases(conn) {
  const client = await getClient(conn, 0);
  let maxDbs = 16;
  try {
    const cfg = await client.config("GET", "databases");
    if (Array.isArray(cfg) && cfg[1]) maxDbs = Math.min(32, Number(cfg[1]) || 16);
  } catch {}

  const info = await client.info("keyspace");
  const counts = new Map();
  for (const line of info.split(/\r?\n/)) {
    const m = line.match(/^db(\d+):keys=(\d+)/);
    if (m) counts.set(Number(m[1]), Number(m[2]));
  }
  const dbs = [];
  for (let i = 0; i < maxDbs; i++) {
    const keyCount = counts.get(i) ?? 0;
    if (i === 0 || keyCount > 0 || i < 16) {
      dbs.push({ name: String(i), tablesCount: keyCount });
    }
  }
  return dbs;
}

async function scanKeys(client, pattern = "*", maxKeys = 200) {
  const keys = [];
  let cursor = "0";
  let passes = 0;
  do {
    const [nextCursor, batch] = await client.scan(cursor, "MATCH", pattern || "*", "COUNT", 100);
    cursor = nextCursor;
    for (const k of batch) {
      keys.push(k);
      if (keys.length >= maxKeys) break;
    }
    passes++;
  } while (cursor !== "0" && keys.length < maxKeys && passes < 30);
  return { keys, hasMore: cursor !== "0" };
}

export async function listTables(conn, { database = "0", search = "" } = {}) {
  const client = await getClient(conn, Number(database) || 0);
  const q = String(search || "").trim();
  const pattern = q ? (q.includes("*") || q.includes("?") ? q : `*${q}*`) : "*";
  const { keys } = await scanKeys(client, pattern, 200);
  if (keys.length === 0) return [];

  const pipe = client.pipeline();
  for (const k of keys) {
    pipe.type(k);
    pipe.ttl(k);
  }
  const res = await pipe.exec();
  return keys.map((k, idx) => ({
    name: k,
    type: res?.[idx * 2]?.[1] || "unknown",
    ttl: Number(res?.[idx * 2 + 1]?.[1] ?? -1),
    rows: null,
  }));
}

async function inspectKeyLength(client, key, type) {
  try {
    if (type === "string") return await client.strlen(key);
    if (type === "hash") return await client.hlen(key);
    if (type === "list") return await client.llen(key);
    if (type === "set") return await client.scard(key);
    if (type === "zset") return await client.zcard(key);
    if (type === "stream") return await client.xlen(key);
  } catch {}
  return null;
}

export async function describeTable(conn, { database = "0", table: key }) {
  if (!key) throw new Error("请指定 Redis Key");
  const client = await getClient(conn, Number(database) || 0);
  const type = await client.type(key);
  if (type === "none") throw new Error(`Key 不存在: ${key}`);
  const ttl = await client.ttl(key);
  const pttl = await client.pttl(key);
  let encoding = "";
  try { encoding = String(await client.object("ENCODING", key) || ""); } catch {}
  let memoryBytes = null;
  try { memoryBytes = await client.memory("USAGE", key); } catch {}
  const length = await inspectKeyLength(client, key, type);

  return {
    table: key,
    database: String(database),
    kind: type,
    columns: [
      { name: "key", type: "string", nullable: false, pk: true, comment: key },
      { name: "type", type, nullable: false, pk: false, comment: encoding ? `编码: ${encoding}` : "" },
      { name: "ttl", type: "integer", nullable: false, pk: false, comment: ttl === -1 ? "永不过期" : `${ttl}s (${pttl}ms)` },
      { name: "length", type: "integer", nullable: true, pk: false, comment: length != null ? String(length) : "-" },
    ],
    indexes: [],
    stats: {
      rowCount: length ?? 1,
      ttl,
      encoding,
      memoryBytes,
    },
  };
}

export async function previewData(conn, { database = "0", table: keyOrPattern = "*", page = 1, pageSize = 50, search = "" }) {
  const started = Date.now();
  const safePage = clampPage(page);
  const safePageSize = clampPageSize(pageSize);
  const client = await getClient(conn, Number(database) || 0);
  const target = String(keyOrPattern || "*").trim();

  // 若目标为通配符模式，返回 Key 列表视图
  if (target === "*" || target.includes("*") || target.includes("?")) {
    const q = String(search || "").trim();
    const pattern = q ? (q.includes("*") ? q : `*${q}*`) : target;
    const { keys } = await scanKeys(client, pattern, 300);
    const pipe = client.pipeline();
    for (const k of keys) {
      pipe.type(k);
      pipe.ttl(k);
    }
    const metaRes = keys.length ? await pipe.exec() : [];
    const total = keys.length;
    const start = (safePage - 1) * safePageSize;
    const slice = keys.slice(start, start + safePageSize).map((k, idx) => {
      const globalIdx = start + idx;
      const t = metaRes?.[globalIdx * 2]?.[1] || "unknown";
      const ttl = Number(metaRes?.[globalIdx * 2 + 1]?.[1] ?? -1);
      return {
        key: k,
        type: t,
        ttl: ttl === -1 ? "永不过期" : `${ttl}s`,
      };
    });
    return {
      columns: [
        { key: "key", title: "Key", type: "string", pk: true, sortable: true },
        { key: "type", title: "类型", type: "string", sortable: true },
        { key: "ttl", title: "TTL", type: "string", sortable: true },
      ],
      rows: slice,
      total,
      page: safePage,
      pageSize: safePageSize,
      executionMs: Date.now() - started,
      queryPreview: `SCAN 0 MATCH ${pattern} COUNT 100`,
    };
  }

  // 具体 Key 内容查看
  const type = await client.type(target);
  if (type === "none") throw new Error(`Key 不存在: ${target}`);
  const q = String(search || "").trim().toLowerCase();

  if (type === "string") {
    const val = await client.get(target);
    let parsedJson = null;
    try { parsedJson = JSON.parse(val); } catch {}
    return {
      columns: [
        { key: "key", title: "Key", type: "string", pk: true },
        { key: "value", title: "Value", type: parsedJson !== null ? "json" : "string" },
      ],
      rows: [{ key: target, value: parsedJson !== null ? parsedJson : val }],
      total: 1,
      page: 1,
      pageSize: safePageSize,
      executionMs: Date.now() - started,
      queryPreview: `GET ${JSON.stringify(target)}`,
    };
  }

  if (type === "hash") {
    const obj = await client.hgetall(target);
    let pairs = Object.entries(obj).map(([field, value]) => ({ field, value }));
    if (q) pairs = pairs.filter((r) => r.field.toLowerCase().includes(q) || String(r.value).toLowerCase().includes(q));
    const start = (safePage - 1) * safePageSize;
    return {
      columns: [
        { key: "field", title: "Field", type: "string", pk: true, sortable: true },
        { key: "value", title: "Value", type: "string", sortable: true },
      ],
      rows: pairs.slice(start, start + safePageSize),
      total: pairs.length,
      page: safePage,
      pageSize: safePageSize,
      executionMs: Date.now() - started,
      queryPreview: `HGETALL ${JSON.stringify(target)}`,
    };
  }

  if (type === "list") {
    const total = await client.llen(target);
    const start = (safePage - 1) * safePageSize;
    const stop = start + safePageSize - 1;
    const vals = await client.lrange(target, start, stop);
    const rows = vals.map((v, i) => ({ index: start + i, value: v }));
    return {
      columns: [
        { key: "index", title: "Index", type: "integer", pk: true },
        { key: "value", title: "Value", type: "string" },
      ],
      rows,
      total,
      page: safePage,
      pageSize: safePageSize,
      executionMs: Date.now() - started,
      queryPreview: `LRANGE ${JSON.stringify(target)} ${start} ${stop}`,
    };
  }

  if (type === "set") {
    let members = await client.smembers(target);
    if (q) members = members.filter((m) => m.toLowerCase().includes(q));
    const start = (safePage - 1) * safePageSize;
    const rows = members.slice(start, start + safePageSize).map((member, idx) => ({ index: start + idx, member }));
    return {
      columns: [
        { key: "index", title: "#", type: "integer" },
        { key: "member", title: "Member", type: "string", pk: true },
      ],
      rows,
      total: members.length,
      page: safePage,
      pageSize: safePageSize,
      executionMs: Date.now() - started,
      queryPreview: `SMEMBERS ${JSON.stringify(target)}`,
    };
  }

  if (type === "zset") {
    const total = await client.zcard(target);
    const start = (safePage - 1) * safePageSize;
    const stop = start + safePageSize - 1;
    const raw = await client.zrange(target, start, stop, "WITHSCORES");
    const rows = [];
    for (let i = 0; i < raw.length; i += 2) {
      rows.push({ rank: start + i / 2, member: raw[i], score: Number(raw[i + 1]) });
    }
    return {
      columns: [
        { key: "rank", title: "Rank", type: "integer" },
        { key: "member", title: "Member", type: "string", pk: true },
        { key: "score", title: "Score", type: "number" },
      ],
      rows,
      total,
      page: safePage,
      pageSize: safePageSize,
      executionMs: Date.now() - started,
      queryPreview: `ZRANGE ${JSON.stringify(target)} ${start} ${stop} WITHSCORES`,
    };
  }

  if (type === "stream") {
    const total = await client.xlen(target);
    const raw = await client.xrange(target, "-", "+", "COUNT", safePageSize);
    const rows = raw.map(([id, fields]) => {
      const obj = {};
      for (let i = 0; i < fields.length; i += 2) obj[fields[i]] = fields[i + 1];
      return { id, fields: obj };
    });
    return {
      columns: [
        { key: "id", title: "Entry ID", type: "string", pk: true },
        { key: "fields", title: "Fields", type: "json" },
      ],
      rows,
      total,
      page: 1,
      pageSize: safePageSize,
      executionMs: Date.now() - started,
      queryPreview: `XRANGE ${JSON.stringify(target)} - + COUNT ${safePageSize}`,
    };
  }

  return {
    columns: [{ key: "type", title: "类型" }],
    rows: [{ type }],
    total: 1,
    page: 1,
    pageSize: safePageSize,
    executionMs: Date.now() - started,
  };
}

export async function executeQuery(conn, { database = "0", query, allowWrite = false }) {
  const verdict = validateRedisCommand(query, {
    readOnly: conn.readOnly !== false,
    allowWrite,
  });
  if (!verdict.allowed) return { ok: false, ...verdict };

  const started = Date.now();
  const client = await getClient(conn, Number(database) || 0);
  const rawRes = await client.call(verdict.cmd, ...verdict.args);

  let rows;
  let columns;
  if (Array.isArray(rawRes)) {
    rows = rawRes.map((v, i) => ({ index: i, value: serializeValue(v) }));
    columns = [{ key: "index", title: "#" }, { key: "value", title: "Value" }];
  } else if (rawRes && typeof rawRes === "object") {
    rows = Object.entries(rawRes).map(([k, v]) => ({ key: k, value: serializeValue(v) }));
    columns = [{ key: "key", title: "Key" }, { key: "value", title: "Value" }];
  } else {
    rows = [{ result: serializeValue(rawRes) }];
    columns = [{ key: "result", title: verdict.cmd }];
  }

  return {
    ok: true,
    isReadOnly: verdict.isReadOnly,
    columns,
    rows,
    rowCount: rows.length,
    executionMs: Date.now() - started,
  };
}

export async function dropTable(conn, { database = "0", table: key }) {
  if (!key || key === "*") throw new Error("请指定具体的 Redis Key");
  const client = await getClient(conn, Number(database) || 0);
  const removed = await client.del(key);
  return { ok: true, key, removed };
}

export async function truncateTable() {
  throw new Error("Redis 单 Key 请使用删除操作");
}

export async function dropDatabase(conn, { database = "0" }) {
  const dbIdx = Number(database);
  if (!Number.isInteger(dbIdx) || dbIdx < 0) throw new Error("无效的 Redis DB 索引");
  const client = await getClient(conn, dbIdx);
  await client.flushdb();
  return { ok: true, database: String(dbIdx) };
}

export async function setKey(conn, { database = "0", key, type = "string", value, field, score, ttl }) {
  const targetKey = String(key || "").trim();
  if (!targetKey) throw new Error("Key 名称不能为空");
  const client = await getClient(conn, Number(database) || 0);
  const t = String(type || "string").toLowerCase();
  if (t === "string") {
    await client.set(targetKey, typeof value === "object" && value !== null ? JSON.stringify(value) : String(value ?? ""));
  } else if (t === "hash") {
    if (field !== undefined && String(field).length > 0) {
      await client.hset(targetKey, String(field), String(value ?? ""));
    } else if (value && typeof value === "object") {
      const flat = {};
      for (const [k, v] of Object.entries(value)) flat[k] = typeof v === "object" ? JSON.stringify(v) : String(v ?? "");
      await client.hset(targetKey, flat);
    } else {
      throw new Error("Hash 类型需提供 field/value 或 JSON 对象");
    }
  } else if (t === "list") {
    await client.rpush(targetKey, String(value ?? ""));
  } else if (t === "set") {
    await client.sadd(targetKey, String(value ?? ""));
  } else if (t === "zset") {
    const s = Number(score);
    if (!Number.isFinite(s)) throw new Error("ZSet score 必须是数字");
    await client.zadd(targetKey, s, String(value ?? ""));
  } else {
    throw new Error(`不支持编辑的 Redis 类型: ${type}`);
  }
  if (ttl !== undefined && ttl !== "" && ttl !== null) {
    const n = Number(ttl);
    if (Number.isFinite(n)) {
      if (n > 0) await client.expire(targetKey, Math.floor(n));
      else await client.persist(targetKey);
    }
  }
  return { ok: true, key: targetKey, type: t };
}

export async function setKeyTtl(conn, { database = "0", key, ttl }) {
  const targetKey = String(key || "").trim();
  if (!targetKey) throw new Error("Key 名称不能为空");
  const client = await getClient(conn, Number(database) || 0);
  const n = Number(ttl);
  if (!Number.isFinite(n)) throw new Error("TTL 必须是整数（-1 表示永不过期）");
  if (n > 0) {
    await client.expire(targetKey, Math.floor(n));
  } else {
    await client.persist(targetKey);
  }
  return { ok: true, key: targetKey, ttl: n > 0 ? Math.floor(n) : -1 };
}

export async function removeKeyField(conn, { database = "0", key, type, field, member }) {
  const targetKey = String(key || "").trim();
  if (!targetKey) throw new Error("Key 名称不能为空");
  const client = await getClient(conn, Number(database) || 0);
  const t = String(type || "").toLowerCase();
  if (t === "hash") {
    await client.hdel(targetKey, String(field ?? ""));
  } else if (t === "set") {
    await client.srem(targetKey, String(member ?? field ?? ""));
  } else if (t === "zset") {
    await client.zrem(targetKey, String(member ?? field ?? ""));
  } else if (t === "list") {
    await client.lrem(targetKey, 1, String(member ?? field ?? ""));
  } else {
    throw new Error(`类型 ${type} 不支持子项删除`);
  }
  return { ok: true, key: targetKey };
}

export async function explainQuery() {
  return { ok: false, error: "Redis 命令无需 SQL 执行计划；可使用 MEMORY USAGE / INFO / SLOWLOG 查看开销" };
}
