/**
 * mysql.mjs — 基于 mysql2/promise 的 MySQL / MariaDB 驱动
 */
import mysql from "mysql2/promise";
import { validateSqlQuery, validateSafeWhereClause, validateColumnType, formatSqlDefaultLiteral } from "./safety.mjs";
import { serializeRow, quoteIdent, inferColumnsFromRows, clampPage, clampPageSize } from "./utils.mjs";

const poolCache = new Map();

function poolKey(conn, database) {
  return JSON.stringify({
    id: conn.id || conn.name,
    host: conn.host || "127.0.0.1",
    port: Number(conn.port) || 3306,
    user: conn.user || "",
    password: conn.password || "",
    database: database || conn.database || "",
    uri: conn.uri || "",
    ssl: !!conn.ssl,
  });
}

function getPool(conn, database) {
  const dbName = database !== undefined ? database : (conn.database || undefined);
  const key = poolKey(conn, dbName);
  let entry = poolCache.get(key);
  if (entry) {
    entry.lastUsed = Date.now();
    return entry.pool;
  }
  const opts = conn.uri
    ? { uri: conn.uri, ...(dbName ? { database: dbName } : {}) }
    : {
        host: conn.host || "127.0.0.1",
        port: Number(conn.port) || 3306,
        user: conn.user || "root",
        password: conn.password || "",
        database: dbName || undefined,
        ssl: conn.ssl ? { rejectUnauthorized: false } : undefined,
        allowPublicKeyRetrieval: !conn.ssl,
      };
  const pool = mysql.createPool({
    ...opts,
    waitForConnections: true,
    connectionLimit: 4,
    connectTimeout: 10000,
    dateStrings: true,
    supportBigNumbers: true,
    bigNumberStrings: true,
  });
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
  const [rows] = await pool.query("SELECT VERSION() AS version, DATABASE() AS currentDb");
  const ver = rows?.[0]?.version || "MySQL";
  const curDb = rows?.[0]?.currentDb || conn.database || "(未选定库)";
  return {
    ok: true,
    version: `MySQL ${ver}`,
    latencyMs: Date.now() - started,
    summary: `当前库: ${curDb}`,
  };
}

export async function listDatabases(conn) {
  const pool = getPool(conn, "");
  const [dbs] = await pool.query("SHOW DATABASES");
  let statsMap = new Map();
  try {
    const [statRows] = await pool.query(
      "SELECT table_schema AS name, COUNT(*) AS tablesCount, COALESCE(SUM(data_length + index_length), 0) AS sizeBytes FROM information_schema.TABLES GROUP BY table_schema"
    );
    statsMap = new Map(statRows.map((r) => [r.name, r]));
  } catch {}
  return dbs.map((row) => {
    const name = row.Database || Object.values(row)[0];
    const st = statsMap.get(name);
    return {
      name,
      tablesCount: st ? Number(st.tablesCount) : undefined,
      sizeBytes: st ? Number(st.sizeBytes) : undefined,
    };
  });
}

export async function listTables(conn, { database, search = "" } = {}) {
  const dbName = database || conn.database;
  if (!dbName) throw new Error("请先选择一个数据库");
  const pool = getPool(conn, dbName);
  const [rows] = await pool.query(
    `SELECT TABLE_NAME AS name, TABLE_TYPE AS rawType, ENGINE AS engine, TABLE_ROWS AS tableRows,
            (COALESCE(DATA_LENGTH,0) + COALESCE(INDEX_LENGTH,0)) AS sizeBytes, TABLE_COMMENT AS comment
       FROM information_schema.TABLES
      WHERE TABLE_SCHEMA = ?
      ORDER BY TABLE_TYPE, TABLE_NAME`,
    [dbName]
  );
  const q = String(search || "").trim().toLowerCase();
  return rows
    .filter((r) => !q || String(r.name).toLowerCase().includes(q))
    .map((r) => ({
      name: r.name,
      type: String(r.rawType).toUpperCase().includes("VIEW") ? "view" : "table",
      engine: r.engine || "",
      rows: r.tableRows != null ? Number(r.tableRows) : null,
      sizeBytes: r.sizeBytes != null ? Number(r.sizeBytes) : null,
      comment: r.comment || "",
    }));
}

async function getMysqlMeta(pool, dbName, tableName) {
  const qt = `${quoteIdent(dbName, "mysql")}.${quoteIdent(tableName, "mysql")}`;
  const [colRows] = await pool.query(
    `SELECT COLUMN_NAME AS name, COLUMN_TYPE AS type, IS_NULLABLE AS isNullable,
            COLUMN_DEFAULT AS defaultValue, COLUMN_KEY AS columnKey, EXTRA AS extra,
            COLUMN_COMMENT AS comment
       FROM information_schema.COLUMNS
      WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ?
      ORDER BY ORDINAL_POSITION`,
    [dbName, tableName]
  );
  if (!colRows || colRows.length === 0) {
    throw new Error(`表或视图不存在: ${dbName}.${tableName}`);
  }
  const columns = colRows.map((c) => ({
    name: c.name,
    type: c.type || "",
    nullable: String(c.isNullable).toUpperCase() === "YES",
    defaultValue: c.defaultValue,
    pk: String(c.columnKey).toUpperCase() === "PRI",
    key: c.columnKey || "",
    extra: c.extra || "",
    comment: c.comment || "",
  }));

  let indexes = [];
  try {
    const [idxRows] = await pool.query(`SHOW INDEX FROM ${qt}`);
    const byName = new Map();
    for (const r of idxRows) {
      const name = r.Key_name;
      if (!byName.has(name)) {
        byName.set(name, {
          name,
          unique: Number(r.Non_unique) === 0,
          type: r.Index_type || "",
          columns: [],
        });
      }
      byName.get(name).columns.push(r.Column_name);
    }
    indexes = [...byName.values()];
  } catch {}

  let ddl = "";
  try {
    const [ddlRows] = await pool.query(`SHOW CREATE TABLE ${qt}`);
    const first = ddlRows?.[0] || {};
    ddl = first["Create Table"] || first["Create View"] || "";
  } catch {}

  let rowCount = null;
  try {
    const [cntRows] = await pool.query(`SELECT COUNT(*) AS cnt FROM ${qt}`);
    rowCount = Number(cntRows?.[0]?.cnt ?? 0);
  } catch {}

  return {
    table: tableName,
    database: dbName,
    kind: ddl.toUpperCase().includes("CREATE ALGORITHM") || ddl.toUpperCase().includes("CREATE VIEW") ? "view" : "table",
    columns,
    indexes,
    ddl,
    stats: {
      rowCount,
      columnCount: columns.length,
      indexCount: indexes.length,
    },
  };
}

export async function describeTable(conn, { database, table }) {
  const dbName = database || conn.database;
  if (!dbName || !table) throw new Error("请指定数据库与表名");
  const pool = getPool(conn, dbName);
  return getMysqlMeta(pool, dbName, table);
}

export async function previewData(conn, { database, table, page = 1, pageSize = 50, sortBy = "", sortDir = "", search = "", where = "" }) {
  const dbName = database || conn.database;
  if (!dbName || !table) throw new Error("请指定数据库与表名");
  const started = Date.now();
  const safePage = clampPage(page);
  const safePageSize = clampPageSize(pageSize);
  const pool = getPool(conn, dbName);
  const meta = await getMysqlMeta(pool, dbName, table);
  const colNames = meta.columns.map((c) => c.name);
  const qt = `${quoteIdent(dbName, "mysql")}.${quoteIdent(table, "mysql")}`;

  const whereParts = [];
  const params = [];
  const q = String(search || "").trim();
  if (q && colNames.length > 0) {
    const likeCols = colNames.slice(0, 24);
    whereParts.push(`(${likeCols.map((c) => `CAST(${quoteIdent(c, "mysql")} AS CHAR) LIKE ?`).join(" OR ")})`);
    const pat = `%${q}%`;
    for (let i = 0; i < likeCols.length; i++) params.push(pat);
  }
  const safeWhere = validateSafeWhereClause(where);
  if (safeWhere) {
    whereParts.push(`(${safeWhere})`);
  }
  const whereSql = whereParts.length > 0 ? ` WHERE ${whereParts.join(" AND ")}` : "";

  let orderSql = "";
  if (sortBy && colNames.includes(sortBy)) {
    const dir = String(sortDir).toLowerCase() === "desc" ? "DESC" : "ASC";
    orderSql = ` ORDER BY ${quoteIdent(sortBy, "mysql")} ${dir}`;
  }

  const [cntRows] = await pool.query(`SELECT COUNT(*) AS cnt FROM ${qt}${whereSql}`, params);
  const total = Number(cntRows?.[0]?.cnt ?? 0);
  const offset = (safePage - 1) * safePageSize;

  const sql = `SELECT * FROM ${qt}${whereSql}${orderSql} LIMIT ? OFFSET ?`;
  const [rawRows, fields] = await pool.query(sql, [...params, safePageSize, offset]);
  const rows = Array.isArray(rawRows) ? rawRows.map(serializeRow) : [];
  const fieldMeta = Array.isArray(fields) ? fields.map((f) => ({ name: f.name, type: "" })) : meta.columns;

  return {
    columns: inferColumnsFromRows(rows, meta.columns.length ? meta.columns : fieldMeta),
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
    dialect: "mysql",
  });
  if (!verdict.allowed) return { ok: false, ...verdict };

  const started = Date.now();
  const dbName = database || conn.database;
  const pool = getPool(conn, dbName);
  const client = await pool.getConnection();
  try {
    const maxRows = clampPageSize(limit, 500, 2000);
    if (verdict.isReadOnly) {
      let inReadOnlyTx = false;
      try {
        await client.query("START TRANSACTION READ ONLY");
        inReadOnlyTx = true;
      } catch {}
      try {
        const [rawResult, fields] = await client.query(String(query).trim());
        if (Array.isArray(rawResult)) {
          const truncated = rawResult.length > maxRows;
          const rows = rawResult.slice(0, maxRows).map(serializeRow);
          const fieldCols = Array.isArray(fields) ? fields.map((f) => ({ name: f.name, type: "" })) : [];
          return {
            ok: true,
            isReadOnly: true,
            columns: inferColumnsFromRows(rows, fieldCols),
            rows,
            rowCount: rawResult.length,
            truncated,
            executionMs: Date.now() - started,
          };
        }
        return {
          ok: true,
          isReadOnly: true,
          columns: [{ key: "result", title: "结果" }],
          rows: [{ result: serializeRow(rawResult) }],
          rowCount: 1,
          executionMs: Date.now() - started,
        };
      } finally {
        if (inReadOnlyTx) {
          try { await client.query("ROLLBACK"); } catch {}
        }
      }
    } else {
      const [result, fields] = await client.query(String(query).trim());
      if (Array.isArray(result)) {
        const rows = result.slice(0, maxRows).map(serializeRow);
        const fieldCols = Array.isArray(fields) ? fields.map((f) => ({ name: f.name, type: "" })) : [];
        return {
          ok: true,
          isReadOnly: false,
          columns: inferColumnsFromRows(rows, fieldCols),
          rows,
          rowCount: result.length,
          truncated: result.length > maxRows,
          executionMs: Date.now() - started,
        };
      }
      return {
        ok: true,
        isReadOnly: false,
        columns: [
          { key: "affectedRows", title: "影响行数" },
          { key: "insertId", title: "Insert ID" },
          { key: "info", title: "详情" },
        ],
        rows: [{
          affectedRows: Number(result?.affectedRows ?? 0),
          insertId: Number(result?.insertId ?? 0),
          info: result?.info || "",
        }],
        rowCount: Number(result?.affectedRows ?? 0),
        executionMs: Date.now() - started,
      };
    }
  } finally {
    client.release();
  }
}

const MYSQL_SYSTEM_DBS = new Set(["mysql", "information_schema", "performance_schema", "sys"]);

export async function dropTable(conn, { database, table }) {
  const dbName = database || conn.database;
  if (!dbName || !table) throw new Error("请指定数据库与表名");
  const pool = getPool(conn, dbName);
  const meta = await getMysqlMeta(pool, dbName, table);
  const qt = `${quoteIdent(dbName, "mysql")}.${quoteIdent(table, "mysql")}`;
  const kindSql = meta.kind === "view" ? "VIEW" : "TABLE";
  await pool.query(`DROP ${kindSql} IF EXISTS ${qt}`);
  return { ok: true, database: dbName, table, kind: meta.kind };
}

export async function truncateTable(conn, { database, table }) {
  const dbName = database || conn.database;
  if (!dbName || !table) throw new Error("请指定数据库与表名");
  const pool = getPool(conn, dbName);
  const meta = await getMysqlMeta(pool, dbName, table);
  if (meta.kind === "view") throw new Error("视图不支持清空数据");
  const qt = `${quoteIdent(dbName, "mysql")}.${quoteIdent(table, "mysql")}`;
  await pool.query(`TRUNCATE TABLE ${qt}`);
  return { ok: true, database: dbName, table };
}

export async function dropDatabase(conn, { database }) {
  const dbName = String(database || "").trim();
  if (!dbName) throw new Error("请指定要删除的数据库名称");
  if (MYSQL_SYSTEM_DBS.has(dbName.toLowerCase())) {
    throw new Error(`禁止删除 MySQL 系统库: ${dbName}`);
  }
  const pool = getPool(conn, "");
  await pool.query(`DROP DATABASE ${quoteIdent(dbName, "mysql")}`);
  await closeConnections(conn.id || conn.name);
  return { ok: true, database: dbName };
}

function buildWhereByKeysMysql(colNames, keyValues) {
  if (!keyValues || typeof keyValues !== "object") throw new Error("缺少主键/定位条件");
  const entries = Object.entries(keyValues).filter(([k]) => colNames.includes(k));
  if (entries.length === 0) throw new Error("定位条件不包含有效列名");
  const clauses = [];
  const params = [];
  for (const [k, v] of entries) {
    const qk = quoteIdent(k, "mysql");
    if (v === null || v === undefined) {
      clauses.push(`${qk} IS NULL`);
    } else {
      clauses.push(`${qk} = ?`);
      params.push(typeof v === "object" ? JSON.stringify(v) : v);
    }
  }
  return { whereSql: clauses.join(" AND "), params };
}

export async function insertRow(conn, { database, table, row }) {
  const dbName = database || conn.database;
  if (!dbName || !table || !row || typeof row !== "object") throw new Error("缺少数据库、表名或行数据");
  const pool = getPool(conn, dbName);
  const meta = await getMysqlMeta(pool, dbName, table);
  const validCols = new Set(meta.columns.map((c) => c.name));
  const entries = Object.entries(row).filter(([k]) => validCols.has(k));
  if (entries.length === 0) throw new Error("未提供任何有效列");
  const qt = `${quoteIdent(dbName, "mysql")}.${quoteIdent(table, "mysql")}`;
  const colsSql = entries.map(([k]) => quoteIdent(k, "mysql")).join(", ");
  const placeholders = entries.map(() => "?").join(", ");
  const vals = entries.map(([, v]) => (v === undefined ? null : (v !== null && typeof v === "object" ? JSON.stringify(v) : v)));
  const [res] = await pool.query(`INSERT INTO ${qt} (${colsSql}) VALUES (${placeholders})`, vals);
  return { ok: true, changes: Number(res?.affectedRows ?? 0), insertId: Number(res?.insertId ?? 0) };
}

export async function updateRow(conn, { database, table, keyValues, changes }) {
  const dbName = database || conn.database;
  if (!dbName || !table || !changes || typeof changes !== "object") throw new Error("缺少数据库、表名或更新字段");
  const pool = getPool(conn, dbName);
  const meta = await getMysqlMeta(pool, dbName, table);
  const colNames = meta.columns.map((c) => c.name);
  const { whereSql, params: whereParams } = buildWhereByKeysMysql(colNames, keyValues);
  const setEntries = Object.entries(changes).filter(([k]) => colNames.includes(k));
  if (setEntries.length === 0) throw new Error("未提供可更新的有效列");
  const qt = `${quoteIdent(dbName, "mysql")}.${quoteIdent(table, "mysql")}`;
  const setSql = setEntries.map(([k]) => `${quoteIdent(k, "mysql")} = ?`).join(", ");
  const setVals = setEntries.map(([, v]) => (v === undefined ? null : (v !== null && typeof v === "object" ? JSON.stringify(v) : v)));
  const [res] = await pool.query(`UPDATE ${qt} SET ${setSql} WHERE ${whereSql} LIMIT 1`, [...setVals, ...whereParams]);
  return { ok: true, changes: Number(res?.affectedRows ?? 0) };
}

export async function deleteRows(conn, { database, table, rowsKeys }) {
  const dbName = database || conn.database;
  if (!dbName || !table || !Array.isArray(rowsKeys) || rowsKeys.length === 0) throw new Error("请选择至少一行进行删除");
  if (rowsKeys.length > 100) throw new Error("单次最多删除 100 行");
  const pool = getPool(conn, dbName);
  const meta = await getMysqlMeta(pool, dbName, table);
  const colNames = meta.columns.map((c) => c.name);
  const qt = `${quoteIdent(dbName, "mysql")}.${quoteIdent(table, "mysql")}`;
  const client = await pool.getConnection();
  let totalDeleted = 0;
  try {
    await client.beginTransaction();
    for (const kv of rowsKeys) {
      const { whereSql, params } = buildWhereByKeysMysql(colNames, kv);
      const [res] = await client.query(`DELETE FROM ${qt} WHERE ${whereSql} LIMIT 1`, params);
      totalDeleted += Number(res?.affectedRows ?? 0);
    }
    await client.commit();
    return { ok: true, deletedRows: totalDeleted };
  } catch (err) {
    try { await client.rollback(); } catch {}
    throw err;
  } finally {
    client.release();
  }
}

export async function explainQuery(conn, { database, query }) {
  const verdict = validateSqlQuery(query, { readOnly: true, allowWrite: false, dialect: "mysql" });
  if (!verdict.allowed) return { ok: false, error: verdict.error || "仅支持对只读 SELECT 语句执行 EXPLAIN" };
  const started = Date.now();
  const pool = getPool(conn, database || conn.database);
  const [rawRows] = await pool.query(`EXPLAIN ${String(query).trim()}`);
  const rows = Array.isArray(rawRows) ? rawRows.map(serializeRow) : [];
  const warnings = [];
  for (const r of rows) {
    const type = String(r.type || "").toUpperCase();
    const extra = String(r.Extra || "");
    const tbl = r.table || "(derived)";
    if (type === "ALL") warnings.push(`表 ${tbl} 触发全表扫描 (type=ALL, 预计扫描 ${r.rows ?? "?"} 行)`);
    if (type === "INDEX") warnings.push(`表 ${tbl} 触发全索引扫描 (type=index)`);
    if (/Using filesort/i.test(extra)) warnings.push(`表 ${tbl} 使用外部排序 (Using filesort)`);
    if (/Using temporary/i.test(extra)) warnings.push(`表 ${tbl} 创建临时表 (Using temporary)`);
  }
  let rawPlan = rows;
  try {
    const [jsonRows] = await pool.query(`EXPLAIN FORMAT=JSON ${String(query).trim()}`);
    const txt = jsonRows?.[0]?.EXPLAIN;
    if (txt) rawPlan = JSON.parse(txt);
  } catch {}
  return {
    ok: true,
    dialect: "mysql",
    executionMs: Date.now() - started,
    warnings,
    columns: inferColumnsFromRows(rows),
    rows,
    rawPlan,
  };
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
  comment = "",
}) {
  const dbName = database || conn.database;
  if (!dbName || !table) throw new Error("请指定数据库与表名");
  const pool = getPool(conn, dbName);
  const meta = await getMysqlMeta(pool, dbName, table);
  if (meta.kind === "view") throw new Error("视图不支持修改字段结构");

  const qt = `${quoteIdent(dbName, "mysql")}.${quoteIdent(table, "mysql")}`;
  const act = String(action || "").toLowerCase();

  const buildColSpec = (colType, isNullable, hasDef, defVal, colComment) => {
    const safeType = validateColumnType(colType);
    const parts = [safeType, isNullable === false ? "NOT NULL" : "NULL"];
    if (hasDef || (defVal !== undefined && defVal !== null && String(defVal).trim() !== "")) {
      const lit = formatSqlDefaultLiteral(defVal, "mysql");
      if (!(isNullable === false && lit === "NULL")) {
        parts.push(`DEFAULT ${lit}`);
      }
    }
    if (colComment) {
      parts.push(`COMMENT '${String(colComment).replace(/'/g, "''")}'`);
    }
    return parts.join(" ");
  };

  if (act === "add") {
    const colName = String(newName || column || "").trim();
    if (!colName) throw new Error("请指定新字段名称");
    const spec = buildColSpec(type, nullable, hasDefault, defaultValue, comment);
    const sql = `ALTER TABLE ${qt} ADD COLUMN ${quoteIdent(colName, "mysql")} ${spec}`;
    await pool.query(sql);
    return { ok: true, database: dbName, table, action: "add", sql };
  }

  const targetCol = String(column || "").trim();
  if (!targetCol) throw new Error("请指定目标字段名");
  const origCol = meta.columns.find((c) => c.name === targetCol);
  if (!origCol) throw new Error(`字段不存在: ${targetCol}`);

  if (act === "drop") {
    const sql = `ALTER TABLE ${qt} DROP COLUMN ${quoteIdent(targetCol, "mysql")}`;
    await pool.query(sql);
    return { ok: true, database: dbName, table, action: "drop", sql };
  }

  if (act === "rename") {
    const nextName = String(newName || "").trim();
    if (!nextName) throw new Error("请指定新的字段名");
    const sql = `ALTER TABLE ${qt} RENAME COLUMN ${quoteIdent(targetCol, "mysql")} TO ${quoteIdent(nextName, "mysql")}`;
    await pool.query(sql);
    return { ok: true, database: dbName, table, action: "rename", sql };
  }

  if (act === "modify") {
    const nextName = String(newName || targetCol).trim();
    const spec = buildColSpec(
      type || origCol.type,
      nullable !== undefined ? nullable : origCol.nullable,
      hasDefault,
      hasDefault ? defaultValue : origCol.defaultValue,
      comment !== undefined ? comment : origCol.comment,
    );
    const sql = nextName !== targetCol
      ? `ALTER TABLE ${qt} CHANGE COLUMN ${quoteIdent(targetCol, "mysql")} ${quoteIdent(nextName, "mysql")} ${spec}`
      : `ALTER TABLE ${qt} MODIFY COLUMN ${quoteIdent(targetCol, "mysql")} ${spec}`;
    await pool.query(sql);
    return { ok: true, database: dbName, table, action: "modify", sql };
  }

  throw new Error(`不支持的改表操作: ${action}`);
}
