/**
 * mongodb.mjs — 基于 mongodb 官方驱动的文档数据库浏览器
 */
import { MongoClient } from "mongodb";
import { parseAndValidateMongoQuery } from "./safety.mjs";
import { serializeValue, serializeRow, inferColumnsFromRows, clampPage, clampPageSize } from "./utils.mjs";

const clientCache = new Map();

function buildMongoUri(conn) {
  if (conn.uri) return conn.uri;
  const host = conn.host || "127.0.0.1";
  const port = Number(conn.port) || 27017;
  const db = conn.database || "admin";
  if (conn.user) {
    const auth = `${encodeURIComponent(conn.user)}:${encodeURIComponent(conn.password || "")}@`;
    const qs = conn.authSource ? `?authSource=${encodeURIComponent(conn.authSource)}` : "";
    return `mongodb://${auth}${host}:${port}/${encodeURIComponent(db)}${qs}`;
  }
  return `mongodb://${host}:${port}/${encodeURIComponent(db)}`;
}

async function getClient(conn) {
  const uri = buildMongoUri(conn);
  const key = JSON.stringify({ id: conn.id || conn.name, uri, ssl: !!conn.ssl });
  let entry = clientCache.get(key);
  if (entry) {
    entry.lastUsed = Date.now();
    return entry.client;
  }
  const client = new MongoClient(uri, {
    serverSelectionTimeoutMS: 8000,
    connectTimeoutMS: 8000,
    ...(conn.ssl ? { tls: true, tlsAllowInvalidCertificates: true } : {}),
  });
  await client.connect();
  entry = { client, connId: conn.id || conn.name, lastUsed: Date.now() };
  clientCache.set(key, entry);
  return client;
}

export async function closeConnections(connId) {
  for (const [key, entry] of [...clientCache.entries()]) {
    if (!connId || entry.connId === connId) {
      clientCache.delete(key);
      try { await entry.client.close(); } catch {}
    }
  }
}

export async function testConnection(conn) {
  const started = Date.now();
  const client = await getClient(conn);
  const admin = client.db("admin");
  await admin.command({ ping: 1 });
  let ver = "MongoDB";
  try {
    const info = await admin.command({ buildInfo: 1 });
    if (info?.version) ver = `MongoDB ${info.version}`;
  } catch {}
  return {
    ok: true,
    version: ver,
    latencyMs: Date.now() - started,
    summary: `默认库: ${conn.database || "admin"}`,
  };
}

export async function listDatabases(conn) {
  const client = await getClient(conn);
  const res = await client.db("admin").admin().listDatabases();
  return (res.databases || []).map((d) => ({
    name: d.name,
    sizeBytes: Number(d.sizeOnDisk ?? 0),
    empty: !!d.empty,
  }));
}

export async function listTables(conn, { database, search = "" } = {}) {
  const dbName = database || conn.database || "test";
  const client = await getClient(conn);
  const db = client.db(dbName);
  const list = await db.listCollections({}, { nameOnly: false }).toArray();
  const q = String(search || "").trim().toLowerCase();
  const filtered = list.filter((c) => !q || c.name.toLowerCase().includes(q));
  filtered.sort((a, b) => a.name.localeCompare(b.name));

  const out = [];
  for (const c of filtered) {
    let rows = null;
    try {
      rows = await db.collection(c.name).estimatedDocumentCount({ maxTimeMS: 2000 });
    } catch {}
    out.push({
      name: c.name,
      type: c.type === "view" ? "view" : "collection",
      rows,
    });
  }
  return out;
}

export async function describeTable(conn, { database, table }) {
  const dbName = database || conn.database || "test";
  if (!table) throw new Error("请指定集合名称");
  const client = await getClient(conn);
  const coll = client.db(dbName).collection(table);

  const docs = await coll.find({}).limit(100).maxTimeMS(4000).toArray();
  const fieldStats = new Map();
  for (const doc of docs) {
    for (const [k, v] of Object.entries(doc)) {
      if (!fieldStats.has(k)) {
        fieldStats.set(k, { name: k, types: new Set(), count: 0 });
      }
      const st = fieldStats.get(k);
      st.count++;
      const t = v === null ? "null" : Array.isArray(v) ? "array" : v?._bsontype || typeof v;
      st.types.add(t);
    }
  }

  const columns = [...fieldStats.values()].map((st) => ({
    name: st.name,
    type: [...st.types].join(" | "),
    nullable: st.count < docs.length || st.types.has("null"),
    pk: st.name === "_id",
    comment: `样本覆盖 ${st.count}/${docs.length}`,
  }));

  let indexes = [];
  try {
    const rawIdx = await coll.indexes();
    indexes = rawIdx.map((idx) => ({
      name: idx.name,
      unique: !!idx.unique,
      columns: Object.entries(idx.key || {}).map(([k, dir]) => `${k}:${dir}`),
    }));
  } catch {}

  let rowCount = null;
  try {
    rowCount = await coll.estimatedDocumentCount({ maxTimeMS: 3000 });
  } catch {}

  return {
    table,
    database: dbName,
    kind: "collection",
    columns,
    indexes,
    ddl: JSON.stringify(indexes, null, 2),
    stats: {
      rowCount,
      columnCount: columns.length,
      indexCount: indexes.length,
      sampledDocs: docs.length,
    },
  };
}

export async function previewData(conn, { database, table, page = 1, pageSize = 50, sortBy = "", sortDir = "", search = "", where = "" }) {
  const dbName = database || conn.database || "test";
  if (!table) throw new Error("请指定集合名称");
  const started = Date.now();
  const safePage = clampPage(page);
  const safePageSize = clampPageSize(pageSize);
  const client = await getClient(conn);
  const coll = client.db(dbName).collection(table);

  let filter = {};
  if (where && String(where).trim()) {
    try {
      const parsed = JSON.parse(String(where).trim());
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
        throw new Error("过滤条件必须是 JSON 对象");
      }
      if ("$where" in parsed || "$function" in parsed) {
        throw new Error("禁止使用 $where / $function");
      }
      filter = parsed;
    } catch (err) {
      throw new Error(`MongoDB 过滤 JSON 无效: ${err.message}`);
    }
  } else if (search && String(search).trim()) {
    // 若搜索内容看似 JSON 过滤对象直接解析，否则匹配常见字符串字段（采样字段）
    const q = String(search).trim();
    if (q.startsWith("{")) {
      filter = JSON.parse(q);
    } else {
      const sample = await coll.find({}).limit(20).toArray();
      const strKeys = new Set();
      for (const doc of sample) {
        for (const [k, v] of Object.entries(doc)) {
          if (typeof v === "string") strKeys.add(k);
        }
      }
      const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const orConds = [...strKeys].slice(0, 12).map((k) => ({ [k]: { $regex: escaped, $options: "i" } }));
      if (orConds.length > 0) filter = { $or: orConds };
    }
  }

  const sort = sortBy ? { [sortBy]: String(sortDir).toLowerCase() === "desc" ? -1 : 1 } : { _id: -1 };
  const total = await coll.countDocuments(filter, { maxTimeMS: 5000 });
  const skip = (safePage - 1) * safePageSize;
  const docs = await coll.find(filter).sort(sort).skip(skip).limit(safePageSize).maxTimeMS(8000).toArray();
  const rows = docs.map(serializeRow);

  return {
    columns: inferColumnsFromRows(rows),
    rows,
    total,
    page: safePage,
    pageSize: safePageSize,
    executionMs: Date.now() - started,
    queryPreview: JSON.stringify({ collection: table, op: "find", filter, sort, skip, limit: safePageSize }),
  };
}

export async function executeQuery(conn, { database, query, allowWrite = false, limit = 500 }) {
  const verdict = parseAndValidateMongoQuery(query, {
    readOnly: conn.readOnly !== false,
    allowWrite,
  });
  if (!verdict.allowed) return { ok: false, ...verdict };

  const started = Date.now();
  const dbName = database || conn.database || "test";
  const client = await getClient(conn);
  const db = client.db(dbName);
  const q = verdict.query;
  const maxRows = clampPageSize(q.limit || limit, 100, 1000);

  if (q.op === "listcollections") {
    const list = await db.listCollections().toArray();
    const rows = list.map(serializeRow);
    return {
      ok: true,
      isReadOnly: true,
      columns: inferColumnsFromRows(rows),
      rows,
      rowCount: rows.length,
      executionMs: Date.now() - started,
    };
  }

  const coll = db.collection(q.collection);
  if (q.op === "find") {
    let cursor = coll.find(q.filter || {}, q.projection ? { projection: q.projection } : {});
    if (q.sort) cursor = cursor.sort(q.sort);
    if (q.skip) cursor = cursor.skip(Number(q.skip) || 0);
    const docs = await cursor.limit(maxRows).maxTimeMS(10000).toArray();
    const rows = docs.map(serializeRow);
    return {
      ok: true,
      isReadOnly: true,
      columns: inferColumnsFromRows(rows),
      rows,
      rowCount: rows.length,
      executionMs: Date.now() - started,
    };
  }

  if (q.op === "aggregate") {
    const pipeline = Array.isArray(q.pipeline) ? [...q.pipeline] : [];
    const hasLimit = pipeline.some((stage) => stage && typeof stage === "object" && "$limit" in stage);
    if (!hasLimit) pipeline.push({ $limit: maxRows });
    const docs = await coll.aggregate(pipeline, { maxTimeMS: 10000 }).toArray();
    const rows = docs.map(serializeRow);
    return {
      ok: true,
      isReadOnly: true,
      columns: inferColumnsFromRows(rows),
      rows,
      rowCount: rows.length,
      executionMs: Date.now() - started,
    };
  }

  if (q.op === "count" || q.op === "countdocuments") {
    const count = await coll.countDocuments(q.filter || {}, { maxTimeMS: 8000 });
    return {
      ok: true,
      isReadOnly: true,
      columns: [{ key: "count", title: "count" }],
      rows: [{ count }],
      rowCount: 1,
      executionMs: Date.now() - started,
    };
  }

  if (q.op === "distinct") {
    const vals = await coll.distinct(String(q.field || "_id"), q.filter || {});
    const rows = vals.slice(0, maxRows).map((v) => ({ value: serializeValue(v) }));
    return {
      ok: true,
      isReadOnly: true,
      columns: [{ key: "value", title: String(q.field || "_id") }],
      rows,
      rowCount: vals.length,
      truncated: vals.length > maxRows,
      executionMs: Date.now() - started,
    };
  }

  if (q.op === "indexes") {
    const idx = await coll.indexes();
    const rows = idx.map(serializeRow);
    return {
      ok: true,
      isReadOnly: true,
      columns: inferColumnsFromRows(rows),
      rows,
      rowCount: rows.length,
      executionMs: Date.now() - started,
    };
  }

  if (q.op === "stats") {
    const stats = await db.command({ collStats: q.collection });
    const row = serializeRow(stats);
    return {
      ok: true,
      isReadOnly: true,
      columns: [{ key: "metric", title: "指标" }, { key: "value", title: "值" }],
      rows: Object.entries(row).slice(0, 60).map(([k, v]) => ({ metric: k, value: serializeValue(v) })),
      rowCount: 1,
      executionMs: Date.now() - started,
    };
  }

  // 受控写入
  let writeResult;
  if (q.op === "insertone") writeResult = await coll.insertOne(q.document || {});
  else if (q.op === "insertmany") writeResult = await coll.insertMany(Array.isArray(q.documents) ? q.documents : []);
  else if (q.op === "updateone") writeResult = await coll.updateOne(q.filter || {}, q.update || {});
  else if (q.op === "updatemany") writeResult = await coll.updateMany(q.filter || {}, q.update || {});
  else if (q.op === "deleteone") writeResult = await coll.deleteOne(q.filter || {});
  else if (q.op === "deletemany") writeResult = await coll.deleteMany(q.filter || {});
  else if (q.op === "replaceone") writeResult = await coll.replaceOne(q.filter || {}, q.document || {});

  const row = serializeRow(writeResult || {});
  return {
    ok: true,
    isReadOnly: false,
    columns: inferColumnsFromRows([row]),
    rows: [row],
    rowCount: 1,
    executionMs: Date.now() - started,
  };
}

const MONGO_SYSTEM_DBS = new Set(["admin", "local", "config"]);

export async function dropTable(conn, { database, table }) {
  const dbName = database || conn.database || "test";
  if (!table) throw new Error("请指定集合名称");
  const client = await getClient(conn);
  await client.db(dbName).collection(table).drop();
  return { ok: true, database: dbName, table };
}

export async function truncateTable(conn, { database, table }) {
  const dbName = database || conn.database || "test";
  if (!table) throw new Error("请指定集合名称");
  const client = await getClient(conn);
  const res = await client.db(dbName).collection(table).deleteMany({});
  return { ok: true, database: dbName, table, deletedRows: Number(res.deletedCount ?? 0) };
}

export async function dropDatabase(conn, { database }) {
  const dbName = String(database || "").trim();
  if (!dbName) throw new Error("请指定要删除的数据库名称");
  if (MONGO_SYSTEM_DBS.has(dbName.toLowerCase())) {
    throw new Error(`禁止删除 MongoDB 系统库: ${dbName}`);
  }
  const client = await getClient(conn);
  await client.db(dbName).dropDatabase();
  return { ok: true, database: dbName };
}
