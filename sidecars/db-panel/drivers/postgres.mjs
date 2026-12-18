/**
 * postgres.mjs — 基于 pg 的 PostgreSQL 驱动
 */
import pg from "pg";
import { validateSqlQuery, validateSafeWhereClause } from "./safety.mjs";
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

  return {
    table: tableRef,
    schema,
    tableName: table,
    kind: "table",
    columns,
    indexes,
    ddl: indexes.map((i) => i.definition + ";").join("\n"),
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
