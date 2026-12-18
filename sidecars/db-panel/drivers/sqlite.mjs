/**
 * sqlite.mjs — 基于 Node 24 内置 node:sqlite 的零依赖 SQLite 驱动
 */
import { DatabaseSync } from "node:sqlite";
import { existsSync, statSync } from "node:fs";
import path from "node:path";
import { validateSqlQuery, validateSafeWhereClause } from "./safety.mjs";
import { serializeRow, quoteIdent, inferColumnsFromRows, clampPage, clampPageSize } from "./utils.mjs";

function resolveSqlitePath(conn) {
  const p = String(conn.filePath || conn.database || conn.host || "").trim();
  if (!p) throw new Error("请提供 SQLite 数据库文件路径");
  if (p === ":memory:") return p;
  return path.resolve(p);
}

function openSqlite(conn, { writable = false } = {}) {
  const target = resolveSqlitePath(conn);
  if (target !== ":memory:" && !existsSync(target)) {
    throw new Error(`SQLite 文件不存在: ${target}`);
  }
  const readOnly = !writable || conn.readOnly !== false;
  return new DatabaseSync(target, { readOnly });
}

export async function testConnection(conn) {
  const started = Date.now();
  const target = resolveSqlitePath(conn);
  const db = openSqlite(conn, { writable: false });
  try {
    const row = db.prepare("SELECT sqlite_version() AS version").get();
    const tables = db.prepare("SELECT COUNT(*) AS cnt FROM sqlite_master WHERE type IN ('table','view') AND name NOT LIKE 'sqlite_%'").get();
    const sizeBytes = target !== ":memory:" ? statSync(target).size : 0;
    return {
      ok: true,
      version: `SQLite ${row?.version || ""}`,
      latencyMs: Date.now() - started,
      summary: `${tables?.cnt ?? 0} 个表/视图 · ${Math.round(sizeBytes / 1024)} KB`,
    };
  } finally {
    db.close();
  }
}

export async function listDatabases(conn) {
  const db = openSqlite(conn, { writable: false });
  try {
    const list = db.prepare("PRAGMA database_list").all();
    return list.map((item) => {
      let sizeBytes = 0;
      if (item.file && existsSync(item.file)) {
        try { sizeBytes = statSync(item.file).size; } catch {}
      }
      return {
        name: item.name || "main",
        file: item.file || ":memory:",
        sizeBytes,
      };
    });
  } finally {
    db.close();
  }
}

export async function listTables(conn, { search = "" } = {}) {
  const db = openSqlite(conn, { writable: false });
  try {
    const rows = db.prepare(
      "SELECT name, type, sql FROM sqlite_master WHERE type IN ('table','view') AND name NOT LIKE 'sqlite_%' ORDER BY CASE type WHEN 'table' THEN 0 ELSE 1 END, name"
    ).all();
    const q = String(search || "").trim().toLowerCase();
    const filtered = q ? rows.filter((r) => r.name.toLowerCase().includes(q)) : rows;
    return filtered.map((r) => {
      let rowCount = null;
      if (r.type === "table") {
        try {
          const c = db.prepare(`SELECT COUNT(*) AS cnt FROM ${quoteIdent(r.name, "sqlite")}`).get();
          rowCount = Number(c?.cnt ?? 0);
        } catch {}
      }
      return {
        name: r.name,
        type: r.type,
        rows: rowCount,
      };
    });
  } finally {
    db.close();
  }
}

function getSqliteMeta(db, tableName) {
  const master = db.prepare(
    "SELECT name, type, sql FROM sqlite_master WHERE type IN ('table','view') AND name = ?"
  ).get(tableName);
  if (!master) throw new Error(`表或视图不存在: ${tableName}`);

  const colsRaw = db.prepare(`PRAGMA table_info(${quoteIdent(tableName, "sqlite")})`).all();
  const columns = colsRaw.map((c) => ({
    name: c.name,
    type: c.type || "ANY",
    nullable: c.notnull === 0,
    defaultValue: c.dflt_value ?? null,
    pk: Number(c.pk || 0) > 0,
    pkOrder: Number(c.pk || 0),
    comment: "",
  }));

  const idxRaw = db.prepare(`PRAGMA index_list(${quoteIdent(tableName, "sqlite")})`).all();
  const indexes = idxRaw.map((idx) => {
    let idxCols = [];
    try {
      idxCols = db.prepare(`PRAGMA index_info(${quoteIdent(idx.name, "sqlite")})`).all().map((ic) => ic.name);
    } catch {}
    return {
      name: idx.name,
      unique: idx.unique === 1,
      origin: idx.origin || "",
      columns: idxCols,
    };
  });

  let foreignKeys = [];
  try {
    foreignKeys = db.prepare(`PRAGMA foreign_key_list(${quoteIdent(tableName, "sqlite")})`).all().map((fk) => ({
      id: fk.id,
      from: fk.from,
      table: fk.table,
      to: fk.to,
      onUpdate: fk.on_update,
      onDelete: fk.on_delete,
    }));
  } catch {}

  let rowCount = null;
  try {
    const cnt = db.prepare(`SELECT COUNT(*) AS cnt FROM ${quoteIdent(tableName, "sqlite")}`).get();
    rowCount = Number(cnt?.cnt ?? 0);
  } catch {}

  return {
    table: tableName,
    kind: master.type,
    columns,
    indexes,
    foreignKeys,
    ddl: master.sql || "",
    stats: {
      rowCount,
      columnCount: columns.length,
      indexCount: indexes.length,
    },
  };
}

export async function describeTable(conn, { table }) {
  if (!table) throw new Error("请指定表名");
  const db = openSqlite(conn, { writable: false });
  try {
    return getSqliteMeta(db, table);
  } finally {
    db.close();
  }
}

export async function previewData(conn, { table, page = 1, pageSize = 50, sortBy = "", sortDir = "", search = "", where = "" }) {
  if (!table) throw new Error("请指定表名");
  const started = Date.now();
  const safePage = clampPage(page);
  const safePageSize = clampPageSize(pageSize);
  const db = openSqlite(conn, { writable: false });
  try {
    const meta = getSqliteMeta(db, table);
    const colNames = meta.columns.map((c) => c.name);
    const qt = quoteIdent(table, "sqlite");

    const whereParts = [];
    const params = [];

    const q = String(search || "").trim();
    if (q && colNames.length > 0) {
      const likeExpr = colNames.slice(0, 24).map((c) => `CAST(${quoteIdent(c, "sqlite")} AS TEXT) LIKE ?`).join(" OR ");
      whereParts.push(`(${likeExpr})`);
      const pat = `%${q}%`;
      for (let i = 0; i < Math.min(colNames.length, 24); i++) params.push(pat);
    }

    const safeWhere = validateSafeWhereClause(where);
    if (safeWhere) {
      whereParts.push(`(${safeWhere})`);
    }

    const whereSql = whereParts.length > 0 ? ` WHERE ${whereParts.join(" AND ")}` : "";

    let orderSql = "";
    if (sortBy && colNames.includes(sortBy)) {
      const dir = String(sortDir).toLowerCase() === "desc" ? "DESC" : "ASC";
      orderSql = ` ORDER BY ${quoteIdent(sortBy, "sqlite")} ${dir}`;
    }

    const totalRow = db.prepare(`SELECT COUNT(*) AS cnt FROM ${qt}${whereSql}`).get(...params);
    const total = Number(totalRow?.cnt ?? 0);
    const offset = (safePage - 1) * safePageSize;

    const sql = `SELECT * FROM ${qt}${whereSql}${orderSql} LIMIT ? OFFSET ?`;
    const rawRows = db.prepare(sql).all(...params, safePageSize, offset);
    const rows = rawRows.map(serializeRow);

    return {
      columns: inferColumnsFromRows(rows, meta.columns),
      rows,
      total,
      page: safePage,
      pageSize: safePageSize,
      executionMs: Date.now() - started,
      queryPreview: sql.replace(/\?/g, (m) => m),
    };
  } finally {
    db.close();
  }
}

export async function executeQuery(conn, { query, allowWrite = false, limit = 500 }) {
  const verdict = validateSqlQuery(query, {
    readOnly: conn.readOnly !== false,
    allowWrite,
    dialect: "sqlite",
  });
  if (!verdict.allowed) return { ok: false, ...verdict };

  const started = Date.now();
  const db = openSqlite(conn, { writable: !verdict.isReadOnly });
  try {
    const stmt = db.prepare(String(query).trim());
    const maxRows = clampPageSize(limit, 500, 2000);
    if (verdict.isReadOnly) {
      const all = stmt.all();
      const truncated = all.length > maxRows;
      const rows = all.slice(0, maxRows).map(serializeRow);
      let stmtCols = [];
      try {
        if (typeof stmt.columns === "function") {
          stmtCols = stmt.columns().map((c) => ({ name: c.name, type: c.type || "" }));
        }
      } catch {}
      return {
        ok: true,
        isReadOnly: true,
        columns: inferColumnsFromRows(rows, stmtCols),
        rows,
        rowCount: all.length,
        truncated,
        executionMs: Date.now() - started,
      };
    } else {
      const info = stmt.run();
      return {
        ok: true,
        isReadOnly: false,
        columns: [{ key: "changes", title: "影响行数" }, { key: "lastInsertRowid", title: "最新 RowID" }],
        rows: [{ changes: Number(info.changes ?? 0), lastInsertRowid: serializeRow({ v: info.lastInsertRowid }).v }],
        rowCount: Number(info.changes ?? 0),
        executionMs: Date.now() - started,
      };
    }
  } finally {
    db.close();
  }
}

export async function dropTable(conn, { table }) {
  if (!table) throw new Error("请指定表名");
  const db = openSqlite(conn, { writable: true });
  try {
    const meta = getSqliteMeta(db, table);
    const kindSql = meta.kind === "view" ? "VIEW" : "TABLE";
    db.exec(`DROP ${kindSql} IF EXISTS ${quoteIdent(table, "sqlite")}`);
    return { ok: true, table, kind: meta.kind };
  } finally {
    db.close();
  }
}

export async function truncateTable(conn, { table }) {
  if (!table) throw new Error("请指定表名");
  const db = openSqlite(conn, { writable: true });
  try {
    const meta = getSqliteMeta(db, table);
    if (meta.kind === "view") throw new Error("视图不支持清空数据");
    const info = db.prepare(`DELETE FROM ${quoteIdent(table, "sqlite")}`).run();
    return { ok: true, table, deletedRows: Number(info.changes ?? 0) };
  } finally {
    db.close();
  }
}

export async function dropDatabase() {
  throw new Error("SQLite 为本地单文件数据库，不支持 DROP DATABASE；如需移除请删除连接或本地文件");
}
