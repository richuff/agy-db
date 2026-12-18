/**
 * sqlite.mjs — 基于 Node 24 内置 node:sqlite 的零依赖 SQLite 驱动
 */
import { DatabaseSync } from "node:sqlite";
import { existsSync, statSync } from "node:fs";
import path from "node:path";
import { validateSqlQuery, validateSafeWhereClause, validateColumnType, formatSqlDefaultLiteral } from "./safety.mjs";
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

function buildWhereByKeysSqlite(colNames, keyValues) {
  if (!keyValues || typeof keyValues !== "object") throw new Error("缺少主键/定位条件");
  const entries = Object.entries(keyValues).filter(([k]) => colNames.includes(k));
  if (entries.length === 0) throw new Error("定位条件不包含有效列名");
  const clauses = [];
  const params = [];
  for (const [k, v] of entries) {
    const qk = quoteIdent(k, "sqlite");
    if (v === null || v === undefined) {
      clauses.push(`${qk} IS NULL`);
    } else {
      clauses.push(`${qk} = ?`);
      params.push(typeof v === "object" ? JSON.stringify(v) : v);
    }
  }
  return { whereSql: clauses.join(" AND "), params };
}

export async function insertRow(conn, { table, row }) {
  if (!table || !row || typeof row !== "object") throw new Error("缺少表名或插入行数据");
  const db = openSqlite(conn, { writable: true });
  try {
    const meta = getSqliteMeta(db, table);
    const validCols = new Set(meta.columns.map((c) => c.name));
    const entries = Object.entries(row).filter(([k]) => validCols.has(k));
    if (entries.length === 0) throw new Error("未提供任何有效列");
    const colsSql = entries.map(([k]) => quoteIdent(k, "sqlite")).join(", ");
    const placeholders = entries.map(() => "?").join(", ");
    const vals = entries.map(([, v]) => (v === undefined ? null : (v !== null && typeof v === "object" ? JSON.stringify(v) : v)));
    const info = db.prepare(`INSERT INTO ${quoteIdent(table, "sqlite")} (${colsSql}) VALUES (${placeholders})`).run(...vals);
    return { ok: true, changes: Number(info.changes ?? 0), lastInsertRowid: serializeRow({ v: info.lastInsertRowid }).v };
  } finally {
    db.close();
  }
}

export async function updateRow(conn, { table, keyValues, changes }) {
  if (!table || !changes || typeof changes !== "object") throw new Error("缺少表名或更新字段");
  const db = openSqlite(conn, { writable: true });
  try {
    const meta = getSqliteMeta(db, table);
    const colNames = meta.columns.map((c) => c.name);
    const { whereSql, params: whereParams } = buildWhereByKeysSqlite(colNames, keyValues);
    const setEntries = Object.entries(changes).filter(([k]) => colNames.includes(k));
    if (setEntries.length === 0) throw new Error("未提供可更新的有效列");
    const setSql = setEntries.map(([k]) => `${quoteIdent(k, "sqlite")} = ?`).join(", ");
    const setVals = setEntries.map(([, v]) => (v === undefined ? null : (v !== null && typeof v === "object" ? JSON.stringify(v) : v)));
    const sql = `UPDATE ${quoteIdent(table, "sqlite")} SET ${setSql} WHERE ${whereSql}`;
    const info = db.prepare(sql).run(...setVals, ...whereParams);
    return { ok: true, changes: Number(info.changes ?? 0) };
  } finally {
    db.close();
  }
}

export async function deleteRows(conn, { table, rowsKeys }) {
  if (!table || !Array.isArray(rowsKeys) || rowsKeys.length === 0) throw new Error("请选择至少一行进行删除");
  if (rowsKeys.length > 100) throw new Error("单次最多删除 100 行");
  const db = openSqlite(conn, { writable: true });
  try {
    const meta = getSqliteMeta(db, table);
    const colNames = meta.columns.map((c) => c.name);
    let totalDeleted = 0;
    db.exec("BEGIN");
    try {
      for (const kv of rowsKeys) {
        const { whereSql, params } = buildWhereByKeysSqlite(colNames, kv);
        const info = db.prepare(`DELETE FROM ${quoteIdent(table, "sqlite")} WHERE ${whereSql}`).run(...params);
        totalDeleted += Number(info.changes ?? 0);
      }
      db.exec("COMMIT");
    } catch (err) {
      try { db.exec("ROLLBACK"); } catch {}
      throw err;
    }
    return { ok: true, deletedRows: totalDeleted };
  } finally {
    db.close();
  }
}

export async function explainQuery(conn, { query }) {
  const verdict = validateSqlQuery(query, { readOnly: true, allowWrite: false, dialect: "sqlite" });
  if (!verdict.allowed) return { ok: false, error: verdict.error || "仅支持对只读 SELECT 语句执行 EXPLAIN" };
  const started = Date.now();
  const db = openSqlite(conn, { writable: false });
  try {
    const raw = db.prepare(`EXPLAIN QUERY PLAN ${String(query).trim()}`).all();
    const rows = raw.map(serializeRow);
    const warnings = [];
    for (const r of rows) {
      const detail = String(r.detail || "");
      if (/^SCAN\b/i.test(detail) && !/USING (?:COVERING )?INDEX/i.test(detail)) {
        warnings.push(`全表扫描风险: ${detail}`);
      }
      if (/USE TEMP B-TREE/i.test(detail)) {
        warnings.push(`临时排序/分组 (TEMP B-TREE): ${detail}`);
      }
    }
    return {
      ok: true,
      dialect: "sqlite",
      executionMs: Date.now() - started,
      warnings,
      columns: inferColumnsFromRows(rows),
      rows,
      rawPlan: rows,
    };
  } finally {
    db.close();
  }
}

export async function alterTable(conn, {
  table,
  action,
  column,
  newName,
  type,
  nullable = true,
  defaultValue,
  hasDefault = false,
}) {
  if (!table) throw new Error("请指定表名");
  const act = String(action || "").toLowerCase();
  const db = openSqlite(conn, { writable: true });
  try {
    const meta = getSqliteMeta(db, table);
    if (meta.kind === "view") throw new Error("视图不支持修改字段结构");
    const qt = quoteIdent(table, "sqlite");

    if (act === "add") {
      const colName = String(newName || column || "").trim();
      if (!colName) throw new Error("请指定新字段名称");
      const safeType = validateColumnType(type);
      const parts = [`ALTER TABLE ${qt} ADD COLUMN ${quoteIdent(colName, "sqlite")} ${safeType}`];
      if (nullable === false) {
        if (!hasDefault && (defaultValue === undefined || defaultValue === null || String(defaultValue).trim() === "")) {
          throw new Error("SQLite 新增 NOT NULL 列必须指定默认值");
        }
        parts.push("NOT NULL");
      }
      if (hasDefault || (defaultValue !== undefined && defaultValue !== null && String(defaultValue).trim() !== "")) {
        parts.push(`DEFAULT ${formatSqlDefaultLiteral(defaultValue, "sqlite")}`);
      }
      const sql = parts.join(" ");
      db.exec(sql);
      return { ok: true, table, action: "add", sql };
    }

    const targetCol = String(column || "").trim();
    if (!targetCol) throw new Error("请指定目标字段名");
    const origCol = meta.columns.find((c) => c.name === targetCol);
    if (!origCol) throw new Error(`字段不存在: ${targetCol}`);

    if (act === "drop") {
      if (meta.columns.length <= 1) throw new Error("不能删除表中的最后一个字段");
      const sql = `ALTER TABLE ${qt} DROP COLUMN ${quoteIdent(targetCol, "sqlite")}`;
      db.exec(sql);
      return { ok: true, table, action: "drop", sql };
    }

    if (act === "rename") {
      const nextName = String(newName || "").trim();
      if (!nextName) throw new Error("请指定新的字段名");
      if (nextName === targetCol) return { ok: true, table, action: "rename", sql: "-- 字段名未变化" };
      const sql = `ALTER TABLE ${qt} RENAME COLUMN ${quoteIdent(targetCol, "sqlite")} TO ${quoteIdent(nextName, "sqlite")}`;
      db.exec(sql);
      return { ok: true, table, action: "rename", sql };
    }

    if (act === "modify") {
      const nextName = String(newName || targetCol).trim();
      const nextType = type ? validateColumnType(type) : origCol.type;
      const nextNullable = nullable !== undefined ? Boolean(nullable) : origCol.nullable;
      const nextDefault = hasDefault
        ? (defaultValue === null || defaultValue === undefined || String(defaultValue).trim() === "" ? null : formatSqlDefaultLiteral(defaultValue, "sqlite"))
        : origCol.defaultValue;

      const onlyRename =
        nextName !== targetCol &&
        nextType.toLowerCase() === String(origCol.type || "").toLowerCase() &&
        nextNullable === origCol.nullable &&
        String(nextDefault ?? "") === String(origCol.defaultValue ?? "");

      if (onlyRename) {
        const sql = `ALTER TABLE ${qt} RENAME COLUMN ${quoteIdent(targetCol, "sqlite")} TO ${quoteIdent(nextName, "sqlite")}`;
        db.exec(sql);
        return { ok: true, table, action: "modify", sql };
      }

      // SQLite 不支持直接 ALTER COLUMN TYPE/CONSTRAINT，使用事务重建表
      const pkCols = meta.columns.filter((c) => c.pk).sort((a, b) => (a.pkOrder || 0) - (b.pkOrder || 0));
      const singlePk = pkCols.length === 1;
      const idxSqls = db.prepare(
        "SELECT name, sql FROM sqlite_master WHERE type = 'index' AND tbl_name = ? AND sql IS NOT NULL"
      ).all(table);

      const tmpName = `__agy_alter_${table}_${Date.now()}`;
      const qTmp = quoteIdent(tmpName, "sqlite");

      const colDefs = meta.columns.map((c) => {
        const isTarget = c.name === targetCol;
        const cName = isTarget ? nextName : c.name;
        const cType = isTarget ? nextType : c.type;
        const cNullable = isTarget ? nextNullable : c.nullable;
        const cDefault = isTarget ? nextDefault : c.defaultValue;
        const defParts = [quoteIdent(cName, "sqlite"), cType || "TEXT"];
        if (singlePk && c.pk) defParts.push("PRIMARY KEY");
        if (!cNullable && !(singlePk && c.pk)) defParts.push("NOT NULL");
        if (cDefault !== null && cDefault !== undefined && String(cDefault) !== "") {
          defParts.push(`DEFAULT ${cDefault}`);
        }
        return defParts.join(" ");
      });

      if (pkCols.length > 1) {
        const pkList = pkCols.map((c) => quoteIdent(c.name === targetCol ? nextName : c.name, "sqlite")).join(", ");
        colDefs.push(`PRIMARY KEY (${pkList})`);
      }

      const createSql = `CREATE TABLE ${qTmp} (${colDefs.join(", ")})`;
      const newColsList = meta.columns.map((c) => quoteIdent(c.name === targetCol ? nextName : c.name, "sqlite")).join(", ");
      const oldColsList = meta.columns.map((c) => quoteIdent(c.name, "sqlite")).join(", ");
      const copySql = `INSERT INTO ${qTmp} (${newColsList}) SELECT ${oldColsList} FROM ${qt}`;
      const dropSql = `DROP TABLE ${qt}`;
      const renameSql = `ALTER TABLE ${qTmp} RENAME TO ${qt}`;

      db.exec("PRAGMA foreign_keys = OFF");
      db.exec("BEGIN IMMEDIATE");
      try {
        db.exec(createSql);
        db.exec(copySql);
        db.exec(dropSql);
        db.exec(renameSql);
        for (const idx of idxSqls) {
          let idxSql = String(idx.sql || "");
          if (nextName !== targetCol) {
            const escapedOld = targetCol.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
            idxSql = idxSql.replace(new RegExp(`(["'\`]?)\\b${escapedOld}\\b\\1`, "g"), quoteIdent(nextName, "sqlite"));
          }
          db.exec(idxSql);
        }
        db.exec("COMMIT");
      } catch (err) {
        try { db.exec("ROLLBACK"); } catch {}
        throw err;
      } finally {
        try { db.exec("PRAGMA foreign_keys = ON"); } catch {}
      }

      return {
        ok: true,
        table,
        action: "modify",
        sql: [createSql, copySql, dropSql, renameSql].join(";\n"),
      };
    }

    throw new Error(`不支持的改表操作: ${action}`);
  } finally {
    db.close();
  }
}
