/**
 * utils.mjs — 数据值安全序列化、标识符引用与列推导工具
 */

export function serializeValue(val) {
  if (val === null || val === undefined) return null;
  if (typeof val === "bigint") return val.toString();
  if (typeof val === "number" || typeof val === "boolean" || typeof val === "string") return val;
  if (val instanceof Date) return Number.isNaN(val.getTime()) ? String(val) : val.toISOString();
  if (Buffer.isBuffer(val) || val instanceof Uint8Array) {
    const buf = Buffer.from(val);
    const previewHex = buf.subarray(0, 32).toString("hex");
    return `<Binary ${buf.length} bytes: ${previewHex}${buf.length > 32 ? "..." : ""}>`;
  }
  if (typeof val === "object") {
    // 兼容 MongoDB BSON ObjectId / Decimal128 / Long / Binary / UUID
    if (typeof val.toHexString === "function") return val.toHexString();
    if (val._bsontype === "Decimal128" || val._bsontype === "Long") return val.toString();
    if (val._bsontype === "Binary") {
      const len = val.length?.() ?? val.buffer?.length ?? 0;
      return `<BSON Binary ${len} bytes>`;
    }
    if (val._bsontype === "UUID") return val.toString();
    try {
      return JSON.parse(JSON.stringify(val, (_k, v) => (typeof v === "bigint" ? v.toString() : v)));
    } catch {
      return String(val);
    }
  }
  return String(val);
}

export function serializeRow(row) {
  if (!row || typeof row !== "object") return { value: serializeValue(row) };
  const out = {};
  for (const [k, v] of Object.entries(row)) {
    out[k] = serializeValue(v);
  }
  return out;
}

export function formatCellForTable(val) {
  if (val === null || val === undefined) return null;
  if (typeof val === "object") {
    try {
      return JSON.stringify(val);
    } catch {
      return String(val);
    }
  }
  return val;
}

export function quoteIdent(name, dialect) {
  const s = String(name || "");
  if (!s || s.includes("\0")) throw new Error("无效的数据库标识符");
  if (dialect === "mysql") {
    return "`" + s.replace(/`/g, "``") + "`";
  }
  return '"' + s.replace(/"/g, '""') + '"';
}

export function splitPgTableName(tableRef) {
  const raw = String(tableRef || "").trim();
  if (!raw) throw new Error("缺少表名");
  const dot = raw.indexOf(".");
  if (dot > 0) {
    return { schema: raw.slice(0, dot), table: raw.slice(dot + 1) };
  }
  return { schema: "public", table: raw };
}

export function inferColumnsFromRows(rows, metaColumns = []) {
  if (Array.isArray(metaColumns) && metaColumns.length > 0) {
    return metaColumns.map((c) => ({
      key: c.name,
      title: c.name,
      type: c.type || "",
      pk: !!c.pk,
      nullable: c.nullable !== false,
      sortable: true,
    }));
  }
  const seen = new Set();
  const cols = [];
  for (const row of rows) {
    if (!row || typeof row !== "object") continue;
    for (const k of Object.keys(row)) {
      if (!seen.has(k)) {
        seen.add(k);
        cols.push({ key: k, title: k, type: "", sortable: true });
      }
    }
  }
  return cols;
}

export function clampPage(val, def = 1) {
  const n = Number(val);
  return Number.isFinite(n) && n >= 1 ? Math.floor(n) : def;
}

export function clampPageSize(val, def = 50, max = 500) {
  const n = Number(val);
  if (!Number.isFinite(n) || n < 1) return def;
  return Math.min(max, Math.floor(n));
}
