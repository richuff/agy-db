/**
 * postgres.mjs — 基于 pg 的 PostgreSQL 驱动
 */
import pg from "pg";
import { validateSqlQuery, validateSafeWhereClause, validateColumnType, formatSqlDefaultLiteral } from "./safety.mjs";
import { serializeRow, quoteIdent, splitPgTableName, inferColumnsFromRows, clampPage, clampPageSize } from "./utils.mjs";

const { Pool } = pg;
const poolCache = new Map();

function poolKey(conn, database) {
  return JSON.stringify({
    id: conn.id || conn.name,
    host: conn.host || "127.0.0.1",
    port: Number(conn.port) || 5432,
    user: conn.user || "",
    password: conn.password || "",
    database: database || conn.database || "postgres",
    uri: conn.uri || "",
    ssl: !!conn.ssl,
  });
}

function getPool(conn, database) {
  const dbName = database || conn.database || "postgres";
  const key = poolKey(conn, dbName);
  let entry = poolCache.get(key);
  if (entry) {
    entry.lastUsed = Date.now();
    return entry.pool;
  }
  const opts = conn.uri
    ? { connectionString: conn.uri }
    : {
        host: conn.host || "127.0.0.1",
        port: Number(conn.port) || 5432,
        user: conn.user || "postgres",
        password: conn.password || "",
        database: dbName,
        ssl: conn.ssl ? { rejectUnauthorized: false } : undefined,
      };
  const pool = new Pool({
    ...opts,
    max: 4,
    connectionTimeoutMillis: 10000,
    idleTimeoutMillis: 60000,
  });
  pool.on("error", () => {});
  entry = { pool, connId: conn.id || conn.name, lastUsed: Date.now() };
  poolCache.set(key, entry);
  return pool;
}

export async function closeConnections(connId) {
  for (const [key, entry] of [...poolCache.entries()]) {
    if (!connId || entry.connId === connId) {
      poolCache.delete(key);
      try { await entry.pool.end(); } catch {}
    }
  }
}

export async function testConnection(conn) {
  const started = Date.now();
  const pool = getPool(conn, conn.database);
  const res = await pool.query("SELECT version() AS version, current_database() AS db, current_schema() AS schema");
  const row = res.rows?.[0] || {};
  const shortVer = String(row.version || "PostgreSQL").split(",")[0];
  return {
    ok: true,
    version: shortVer,
    latencyMs: Date.now() - started,
    summary: `库: ${row.db || "postgres"} (${row.schema || "public"})`,
  };
}

export async function listDatabases(conn) {
  const pool = getPool(conn, conn.database);
  const res = await pool.query(
    `SELECT datname AS name, pg_database_size(datname) AS size_bytes
       FROM pg_database
      WHERE datistemplate = false
      ORDER BY datname`
  );
  return res.rows.map((r) => ({
    name: r.name,
    sizeBytes: Number(r.size_bytes ?? 0),
  }));
}

export async function listTables(conn, { database, search = "" } = {}) {
  const pool = getPool(conn, database || conn.database);
  const res = await pool.query(
    `SELECT t.table_schema AS schema_name,
            t.table_name AS table_name,
            t.table_type AS table_type,
            COALESCE(s.n_live_tup, 0) AS row_est,
            pg_total_relation_size(quote_ident(t.table_schema) || '.' || quote_ident(t.table_name)) AS size_bytes
       FROM information_schema.tables t
       LEFT JOIN pg_stat_user_tables s
         ON s.schemaname = t.table_schema AND s.relname = t.table_name
      WHERE t.table_schema NOT IN ('pg_catalog', 'information_schema')
      ORDER BY CASE WHEN t.table_schema = 'public' THEN 0 ELSE 1 END, t.table_schema, t.table_type, t.table_name`
  );
  const q = String(search || "").trim().toLowerCase();
  return res.rows
    .map((r) => {
      const fullName = r.schema_name === "public" ? r.table_name : `${r.schema_name}.${r.table_name}`;
      return {
        name: fullName,
        schema: r.schema_name,
        tableName: r.table_name,
        type: String(r.table_type).toUpperCase().includes("VIEW") ? "view" : "table",
        rows: Number(r.row_est ?? 0),
        sizeBytes: Number(r.size_bytes ?? 0),
      };
    })
    .filter((r) => !q || r.name.toLowerCase().includes(q));
}

async function getPgMeta(pool, tableRef) {
  const { schema, table } = splitPgTableName(tableRef);
  const colRes = await pool.query(
    `SELECT c.column_name AS name,
            c.data_type AS data_type,
            c.udt_name AS udt_name,
            c.is_nullable AS is_nullable,
            c.column_default AS default_value,
            EXISTS (
              SELECT 1
                FROM information_schema.table_constraints tc
                JOIN information_schema.key_column_usage kcu
                  ON tc.constraint_name = kcu.constraint_name
                 AND tc.table_schema = kcu.table_schema
               WHERE tc.table_schema = c.table_schema
                 AND tc.table_name = c.table_name
                 AND tc.constraint_type = 'PRIMARY KEY'
                 AND kcu.column_name = c.column_name
            ) AS is_pk
       FROM information_schema.columns c
      WHERE c.table_schema = $1 AND c.table_name = $2
      ORDER BY c.ordinal_position`,
    [schema, table]
  );
  if (!colRes.rows || colRes.rows.length === 0) {
    throw new Error(`表或视图不存在: ${schema}.${table}`);
  }
  const columns = colRes.rows.map((c) => ({
    name: c.name,
    type: c.udt_name || c.data_type || "",
    nullable: String(c.is_nullable).toUpperCase() === "YES",
    defaultValue: c.default_value,
    pk: !!c.is_pk,
    comment: "",
  }));

  const idxRes = await pool.query(
    `SELECT indexname AS name, indexdef AS def
       FROM pg_indexes
      WHERE schemaname = $1 AND tablename = $2
      ORDER BY indexname`,
    [schema, table]
  );
  const indexes = idxRes.rows.map((idx) => ({
    name: idx.name,
    unique: /\bCREATE\s+UNIQUE\b/i.test(idx.def || ""),
    definition: idx.def || "",
    columns: [],
  }));

  const qt = `${quoteIdent(schema, "postgres")}.${quoteIdent(table, "postgres")}`;
  let rowCount = null;
  try {
    const cntRes = await pool.query(`SELECT COUNT(*) AS cnt FROM ${qt}`);
    rowCount = Number(cntRes.rows?.[0]?.cnt ?? 0);
  } catch {}

  const colDefs = columns.map((c) => {
    const parts = [`  ${quoteIdent(c.name, "postgres")} ${c.type || "text"}`];
    if (!c.nullable) parts.push("NOT NULL");
    if (c.defaultValue != null) parts.push(`DEFAULT ${c.defaultValue}`);
    return parts.join(" ");
  });
  const pkCols = columns.filter((c) => c.pk).map((c) => quoteIdent(c.name, "postgres"));
  if (pkCols.length > 0) {
    colDefs.push(`  PRIMARY KEY (${pkCols.join(", ")})`);
  }
  const createTableDdl = `CREATE TABLE ${qt} (\n${colDefs.join(",\n")}\n);`;
  const idxDdl = indexes
    .filter((i) => !/\b_pkey\b/i.test(i.name))
    .map((i) => i.definition + ";")
    .join("\n");

  return {
    table: tableRef,
    schema,
    tableName: table,
    kind: "table",
    columns,
    indexes,
    ddl: [createTableDdl, idxDdl].filter(Boolean).join("\n\n"),
    stats: {
      rowCount,
      columnCount: columns.length,
      indexCount: indexes.length,
    },
  };
}

export async function describeTable(conn, { database, table }) {
  if (!table) throw new Error("请指定表名");
  const pool = getPool(conn, database || conn.database);
  return getPgMeta(pool, table);
}

export async function previewData(conn, { database, table, page = 1, pageSize = 50, sortBy = "", sortDir = "", search = "", where = "" }) {
  if (!table) throw new Error("请指定表名");
  const started = Date.now();
  const safePage = clampPage(page);
  const safePageSize = clampPageSize(pageSize);
  const pool = getPool(conn, database || conn.database);
  const meta = await getPgMeta(pool, table);
  const colNames = meta.columns.map((c) => c.name);
  const qt = `${quoteIdent(meta.schema, "postgres")}.${quoteIdent(meta.tableName, "postgres")}`;

  const whereParts = [];
  const params = [];
  const q = String(search || "").trim();
  if (q && colNames.length > 0) {
    params.push(`%${q}%`);
    const likeCols = colNames.slice(0, 24);
    whereParts.push(`(${likeCols.map((c) => `CAST(${quoteIdent(c, "postgres")} AS TEXT) ILIKE $1`).join(" OR ")})`);
  }
  const safeWhere = validateSafeWhereClause(where);
  if (safeWhere) {
    whereParts.push(`(${safeWhere})`);
  }
  const whereSql = whereParts.length > 0 ? ` WHERE ${whereParts.join(" AND ")}` : "";

  let orderSql = "";
  if (sortBy && colNames.includes(sortBy)) {
    const dir = String(sortDir).toLowerCase() === "desc" ? "DESC" : "ASC";
    orderSql = ` ORDER BY ${quoteIdent(sortBy, "postgres")} ${dir}`;
  }

  const cntRes = await pool.query(`SELECT COUNT(*) AS cnt FROM ${qt}${whereSql}`, params);
  const total = Number(cntRes.rows?.[0]?.cnt ?? 0);
  const offset = (safePage - 1) * safePageSize;

  const limitIdx = params.length + 1;
  const offsetIdx = params.length + 2;
  const sql = `SELECT * FROM ${qt}${whereSql}${orderSql} LIMIT $${limitIdx} OFFSET $${offsetIdx}`;
  const res = await pool.query(sql, [...params, safePageSize, offset]);
  const rows = (res.rows || []).map(serializeRow);

  return {
    columns: inferColumnsFromRows(rows, meta.columns),
    rows,
    total,
    page: safePage,
    pageSize: safePageSize,
    executionMs: Date.now() - started,
    queryPreview: sql,
  };
}

export async function executeQuery(conn, { database, query, allowWrite = false, limit = 500 }) {
  const verdict = validateSqlQuery(query, {
    readOnly: conn.readOnly !== false,
    allowWrite,
    dialect: "postgres",
  });
  if (!verdict.allowed) return { ok: false, ...verdict };

  const started = Date.now();
  const pool = getPool(conn, database || conn.database);
  const client = await pool.connect();
  try {
    const maxRows = clampPageSize(limit, 500, 2000);
    if (verdict.isReadOnly) {
      await client.query("BEGIN READ ONLY");
      try {
        const res = await client.query(String(query).trim());
        const allRows = res.rows || [];
        const truncated = allRows.length > maxRows;
        const rows = allRows.slice(0, maxRows).map(serializeRow);
        const fieldCols = Array.isArray(res.fields) ? res.fields.map((f) => ({ name: f.name, type: "" })) : [];
        return {
          ok: true,
          isReadOnly: true,
          columns: inferColumnsFromRows(rows, fieldCols),
          rows,
          rowCount: allRows.length,
          truncated,
          executionMs: Date.now() - started,
        };
      } finally {
        try { await client.query("ROLLBACK"); } catch {}
      }
    } else {
      const res = await client.query(String(query).trim());
      if (Array.isArray(res.rows) && res.rows.length > 0) {
        const rows = res.rows.slice(0, maxRows).map(serializeRow);
        const fieldCols = Array.isArray(res.fields) ? res.fields.map((f) => ({ name: f.name, type: "" })) : [];
        return {
          ok: true,
          isReadOnly: false,
          columns: inferColumnsFromRows(rows, fieldCols),
          rows,
          rowCount: res.rowCount ?? rows.length,
          executionMs: Date.now() - started,
        };
      }
      return {
        ok: true,
        isReadOnly: false,
        columns: [
          { key: "command", title: "命令" },
          { key: "rowCount", title: "影响行数" },
        ],
        rows: [{ command: res.command || verdict.verb, rowCount: Number(res.rowCount ?? 0) }],
        rowCount: Number(res.rowCount ?? 0),
        executionMs: Date.now() - started,
      };
    }
  } finally {
    client.release();
  }
}

const PG_SYSTEM_DBS = new Set(["postgres", "template0", "template1"]);

export async function dropTable(conn, { database, table }) {
  if (!table) throw new Error("请指定表名");
  const pool = getPool(conn, database || conn.database);
  const { schema, table: tbl } = splitPgTableName(table);
  const qt = `${quoteIdent(schema, "postgres")}.${quoteIdent(tbl, "postgres")}`;
  await pool.query(`DROP TABLE IF EXISTS ${qt}`);
  return { ok: true, table };
}

export async function truncateTable(conn, { database, table }) {
  if (!table) throw new Error("请指定表名");
  const pool = getPool(conn, database || conn.database);
  const { schema, table: tbl } = splitPgTableName(table);
  const qt = `${quoteIdent(schema, "postgres")}.${quoteIdent(tbl, "postgres")}`;
  await pool.query(`TRUNCATE TABLE ${qt}`);
  return { ok: true, table };
}

export async function dropDatabase(conn, { database }) {
  const dbName = String(database || "").trim();
  if (!dbName) throw new Error("请指定要删除的数据库名称");
  if (PG_SYSTEM_DBS.has(dbName.toLowerCase())) {
    throw new Error(`禁止删除 PostgreSQL 系统库: ${dbName}`);
  }
  await closeConnections(conn.id || conn.name);
  const maintPool = getPool(conn, "postgres");
  await maintPool.query(`DROP DATABASE ${quoteIdent(dbName, "postgres")}`);
  return { ok: true, database: dbName };
}

function buildWhereByKeysPg(colNames, keyValues, startIdx = 1) {
  if (!keyValues || typeof keyValues !== "object") throw new Error("缺少主键/定位条件");
  const entries = Object.entries(keyValues).filter(([k]) => colNames.includes(k));
  if (entries.length === 0) throw new Error("定位条件不包含有效列名");
  const clauses = [];
  const params = [];
  let idx = startIdx;
  for (const [k, v] of entries) {
    const qk = quoteIdent(k, "postgres");
    if (v === null || v === undefined) {
      clauses.push(`${qk} IS NULL`);
    } else {
      clauses.push(`${qk} = $${idx++}`);
      params.push(v);
    }
  }
  return { whereSql: clauses.join(" AND "), params };
}

export async function insertRow(conn, { database, table, row }) {
  if (!table || !row || typeof row !== "object") throw new Error("缺少表名或插入行数据");
  const pool = getPool(conn, database || conn.database);
  const meta = await getPgMeta(pool, table);
  const validCols = new Set(meta.columns.map((c) => c.name));
  const entries = Object.entries(row).filter(([k]) => validCols.has(k));
  if (entries.length === 0) throw new Error("未提供任何有效列");
  const qt = `${quoteIdent(meta.schema, "postgres")}.${quoteIdent(meta.tableName, "postgres")}`;
  const colsSql = entries.map(([k]) => quoteIdent(k, "postgres")).join(", ");
  const placeholders = entries.map((_, i) => `$${i + 1}`).join(", ");
  const vals = entries.map(([, v]) => (v === undefined ? null : v));
  const res = await pool.query(`INSERT INTO ${qt} (${colsSql}) VALUES (${placeholders})`, vals);
  return { ok: true, changes: Number(res.rowCount ?? 0) };
}

export async function updateRow(conn, { database, table, keyValues, changes }) {
  if (!table || !changes || typeof changes !== "object") throw new Error("缺少表名或更新字段");
  const pool = getPool(conn, database || conn.database);
  const meta = await getPgMeta(pool, table);
  const colNames = meta.columns.map((c) => c.name);
  const setEntries = Object.entries(changes).filter(([k]) => colNames.includes(k));
  if (setEntries.length === 0) throw new Error("未提供可更新的有效列");
  const setSql = setEntries.map(([k], i) => `${quoteIdent(k, "postgres")} = $${i + 1}`).join(", ");
  const setVals = setEntries.map(([, v]) => (v === undefined ? null : v));
  const { whereSql, params: whereParams } = buildWhereByKeysPg(colNames, keyValues, setEntries.length + 1);
  const qt = `${quoteIdent(meta.schema, "postgres")}.${quoteIdent(meta.tableName, "postgres")}`;
  const res = await pool.query(`UPDATE ${qt} SET ${setSql} WHERE ${whereSql}`, [...setVals, ...whereParams]);
  return { ok: true, changes: Number(res.rowCount ?? 0) };
}

export async function deleteRows(conn, { database, table, rowsKeys }) {
  if (!table || !Array.isArray(rowsKeys) || rowsKeys.length === 0) throw new Error("请选择至少一行进行删除");
  if (rowsKeys.length > 100) throw new Error("单次最多删除 100 行");
  const pool = getPool(conn, database || conn.database);
  const meta = await getPgMeta(pool, table);
  const colNames = meta.columns.map((c) => c.name);
  const qt = `${quoteIdent(meta.schema, "postgres")}.${quoteIdent(meta.tableName, "postgres")}`;
  const client = await pool.connect();
  let totalDeleted = 0;
  try {
    await client.query("BEGIN");
    for (const kv of rowsKeys) {
      const { whereSql, params } = buildWhereByKeysPg(colNames, kv, 1);
      const res = await client.query(`DELETE FROM ${qt} WHERE ${whereSql}`, params);
      totalDeleted += Number(res.rowCount ?? 0);
    }
    await client.query("COMMIT");
    return { ok: true, deletedRows: totalDeleted };
  } catch (err) {
    try { await client.query("ROLLBACK"); } catch {}
    throw err;
  } finally {
    client.release();
  }
}

export async function explainQuery(conn, { database, query }) {
  const verdict = validateSqlQuery(query, { readOnly: true, allowWrite: false, dialect: "postgres" });
  if (!verdict.allowed) return { ok: false, error: verdict.error || "仅支持对只读 SELECT 语句执行 EXPLAIN" };
  const started = Date.now();
  const pool = getPool(conn, database || conn.database);
  const client = await pool.connect();
  try {
    await client.query("BEGIN READ ONLY");
    const res = await client.query(`EXPLAIN (FORMAT JSON, COSTS true) ${String(query).trim()}`);
    await client.query("ROLLBACK");
    const rawPlan = res.rows?.[0]?.["QUERY PLAN"] || [];
    const warnings = [];
    const steps = [];
    const walk = (node, depth = 0) => {
      if (!node || typeof node !== "object") return;
      const nodeType = node["Node Type"] || "";
      const rel = node["Relation Name"] || node["Index Name"] || "";
      const cost = node["Total Cost"] != null ? Number(node["Total Cost"]).toFixed(2) : "";
      const planRows = node["Plan Rows"] ?? "";
      steps.push({
        step: `${"  ".repeat(depth)}${nodeType}`,
        relation: rel,
        cost,
        rows: planRows,
        filter: node["Filter"] || node["Index Cond"] || "",
      });
      if (nodeType === "Seq Scan") {
        warnings.push(`顺序全表扫描 (Seq Scan): ${rel || "未知表"}（预估 ${planRows} 行，cost=${cost}）`);
      }
      if (nodeType === "Sort" && Number(node["Plan Rows"] || 0) > 1000) {
        warnings.push(`大数据量排序 (Sort): 预估 ${planRows} 行`);
      }
      if (Array.isArray(node.Plans)) {
        for (const child of node.Plans) walk(child, depth + 1);
      }
    };
    if (Array.isArray(rawPlan) && rawPlan[0]?.Plan) walk(rawPlan[0].Plan, 0);
    return {
      ok: true,
      dialect: "postgres",
      executionMs: Date.now() - started,
      warnings,
      columns: [
        { key: "step", title: "算子节点" },
        { key: "relation", title: "目标表/索引" },
        { key: "cost", title: "总成本" },
        { key: "rows", title: "预估行数" },
        { key: "filter", title: "过滤/索引条件" },
      ],
      rows: steps,
      rawPlan,
    };
  } finally {
    try { await client.query("ROLLBACK"); } catch {}
    client.release();
  }
}

export async function alterTable(conn, {
  database,
  table,
  action,
  column,
  newName,
  type,
  nullable = true,
  defaultValue,
  hasDefault = false,
  comment,
}) {
  if (!table) throw new Error("请指定表名");
  const pool = getPool(conn, database || conn.database);
  const meta = await getPgMeta(pool, table);
  if (meta.kind === "view") throw new Error("视图不支持修改字段结构");

  const qt = `${quoteIdent(meta.schema, "postgres")}.${quoteIdent(meta.tableName, "postgres")}`;
  const act = String(action || "").toLowerCase();
  const executedSqls = [];

  if (act === "add") {
    const colName = String(newName || column || "").trim();
    if (!colName) throw new Error("请指定新字段名称");
    const safeType = validateColumnType(type);
    const parts = [`ALTER TABLE ${qt} ADD COLUMN ${quoteIdent(colName, "postgres")} ${safeType}`];
    if (nullable === false) parts.push("NOT NULL");
    if (hasDefault || (defaultValue !== undefined && defaultValue !== null && String(defaultValue).trim() !== "")) {
      const lit = formatSqlDefaultLiteral(defaultValue, "postgres");
      if (!(nullable === false && lit === "NULL")) parts.push(`DEFAULT ${lit}`);
    }
    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      const sql = parts.join(" ");
      await client.query(sql);
      executedSqls.push(sql);
      if (comment) {
        const cSql = `COMMENT ON COLUMN ${qt}.${quoteIdent(colName, "postgres")} IS '${String(comment).replace(/'/g, "''")}'`;
        await client.query(cSql);
        executedSqls.push(cSql);
      }
      await client.query("COMMIT");
      return { ok: true, table, action: "add", sql: executedSqls.join(";\n") };
    } catch (err) {
      try { await client.query("ROLLBACK"); } catch {}
      throw err;
    } finally {
      client.release();
    }
  }

  const targetCol = String(column || "").trim();
  if (!targetCol) throw new Error("请指定目标字段名");
  const origCol = meta.columns.find((c) => c.name === targetCol);
  if (!origCol) throw new Error(`字段不存在: ${targetCol}`);

  if (act === "drop") {
    const sql = `ALTER TABLE ${qt} DROP COLUMN ${quoteIdent(targetCol, "postgres")}`;
    await pool.query(sql);
    return { ok: true, table, action: "drop", sql };
  }

  if (act === "rename") {
    const nextName = String(newName || "").trim();
    if (!nextName) throw new Error("请指定新的字段名");
    if (nextName === targetCol) return { ok: true, table, action: "rename", sql: "-- 字段名未变化" };
    const sql = `ALTER TABLE ${qt} RENAME COLUMN ${quoteIdent(targetCol, "postgres")} TO ${quoteIdent(nextName, "postgres")}`;
    await pool.query(sql);
    return { ok: true, table, action: "rename", sql };
  }

  if (act === "modify") {
    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      let curName = targetCol;
      const nextName = String(newName || targetCol).trim();
      if (nextName && nextName !== targetCol) {
        const rSql = `ALTER TABLE ${qt} RENAME COLUMN ${quoteIdent(targetCol, "postgres")} TO ${quoteIdent(nextName, "postgres")}`;
        await client.query(rSql);
        executedSqls.push(rSql);
        curName = nextName;
      }
      const qCol = quoteIdent(curName, "postgres");
      if (type && String(type).trim().toLowerCase() !== String(origCol.type || "").trim().toLowerCase()) {
        const safeType = validateColumnType(type);
        const tSql = `ALTER TABLE ${qt} ALTER COLUMN ${qCol} TYPE ${safeType} USING ${qCol}::${safeType}`;
        await client.query(tSql);
        executedSqls.push(tSql);
      }
      if (nullable !== undefined && Boolean(nullable) !== origCol.nullable) {
        const nSql = `ALTER TABLE ${qt} ALTER COLUMN ${qCol} ${nullable ? "DROP NOT NULL" : "SET NOT NULL"}`;
        await client.query(nSql);
        executedSqls.push(nSql);
      }
      if (hasDefault) {
        const isClear = defaultValue === null || defaultValue === undefined || String(defaultValue).trim() === "";
        const dSql = isClear
          ? `ALTER TABLE ${qt} ALTER COLUMN ${qCol} DROP DEFAULT`
          : `ALTER TABLE ${qt} ALTER COLUMN ${qCol} SET DEFAULT ${formatSqlDefaultLiteral(defaultValue, "postgres")}`;
        await client.query(dSql);
        executedSqls.push(dSql);
      }
      if (comment !== undefined && String(comment) !== String(origCol.comment || "")) {
        const cSql = `COMMENT ON COLUMN ${qt}.${qCol} IS '${String(comment).replace(/'/g, "''")}'`;
        await client.query(cSql);
        executedSqls.push(cSql);
      }
      await client.query("COMMIT");
      return {
        ok: true,
        table,
        action: "modify",
        sql: executedSqls.join(";\n") || "-- 未检测到字段定义变更",
      };
    } catch (err) {
      try { await client.query("ROLLBACK"); } catch {}
      throw err;
    } finally {
      client.release();
    }
  }

  throw new Error(`不支持的改表操作: ${action}`);
}
