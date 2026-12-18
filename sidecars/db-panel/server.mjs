#!/usr/bin/env node
/**
 * server.mjs — agy-db 本地 HTTP API 后端（127.0.0.1，支持 SQLite / MySQL / PostgreSQL / MongoDB / Redis）
 */
import http from "node:http";
import { createCipheriv, createDecipheriv, createHash, randomBytes, randomUUID } from "node:crypto";
import {
  readFileSync,
  writeFileSync,
  existsSync,
  appendFileSync,
  mkdirSync,
  readdirSync,
  statSync,
  lstatSync,
} from "node:fs";
import { homedir, hostname as osHostname } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { getDriver, DRIVER_TYPES, closeAllConnections } from "./drivers/index.mjs";
import { quoteIdent, splitPgTableName } from "./drivers/utils.mjs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_DIR = process.env.AGY_DB_DATA_DIR
  ? path.resolve(process.env.AGY_DB_DATA_DIR)
  : path.join(homedir(), ".agy-db");
const CONNECTIONS_FILE = path.join(DATA_DIR, "connections.json");
const HISTORY_FILE = path.join(DATA_DIR, "history.json");
const AUDIT_LOG = path.join(DATA_DIR, "audit.log");
const PORT_FILE = path.join(__dirname, "port.json");

mkdirSync(DATA_DIR, { recursive: true });

/* ---------------- 凭据加解密 (AES-256-GCM) ---------------- */
const KEY = createHash("sha256")
  .update([
    process.env.USERNAME || process.env.USER || "user",
    process.env.COMPUTERNAME || osHostname(),
    "agy-db-v1",
  ].join("|"))
  .digest();

function encrypt(text) {
  if (!text) return "";
  try {
    const iv = randomBytes(12);
    const c = createCipheriv("aes-256-gcm", KEY, iv);
    const enc = Buffer.concat([c.update(String(text), "utf8"), c.final()]);
    const tag = c.getAuthTag();
    return "aes:" + Buffer.concat([iv, tag, enc]).toString("base64");
  } catch {
    return "b64:" + Buffer.from(String(text), "utf8").toString("base64");
  }
}

function decrypt(stored) {
  if (!stored) return "";
  const str = String(stored);
  const idx = str.indexOf(":");
  if (idx < 0) return str;
  const kind = str.slice(0, idx);
  const val = str.slice(idx + 1);
  if (kind === "aes") {
    try {
      const raw = Buffer.from(val, "base64");
      const iv = raw.subarray(0, 12);
      const tag = raw.subarray(12, 28);
      const enc = raw.subarray(28);
      const d = createDecipheriv("aes-256-gcm", KEY, iv);
      d.setAuthTag(tag);
      return Buffer.concat([d.update(enc), d.final()]).toString("utf8");
    } catch (e) {
      console.error("[agy-db] 解密失败:", e.message);
      return "";
    }
  }
  if (kind === "b64" || kind === "plain") {
    return Buffer.from(val, "base64").toString("utf8");
  }
  return str;
}

/* ---------------- 存储与历史 ---------------- */
function readJson(file, def) {
  try {
    const text = readFileSync(file, "utf8");
    if (!text.trim()) return def;
    return JSON.parse(text);
  } catch (err) {
    if (err.code === "ENOENT") {
      try {
        lstatSync(file);
      } catch (statErr) {
        if (statErr.code === "ENOENT") return def;
      }
    }
    return def;
  }
}

function writeJson(file, value) {
  mkdirSync(path.dirname(file), { recursive: true });
  writeFileSync(file, JSON.stringify(value, null, 2), { mode: 0o600 });
}

function audit(entry) {
  try {
    appendFileSync(AUDIT_LOG, JSON.stringify({ at: Date.now(), ...entry }) + "\n", { mode: 0o600 });
  } catch {}
}

let historyCache = null;
function loadHistory() {
  if (historyCache === null) {
    const raw = readJson(HISTORY_FILE, []);
    historyCache = Array.isArray(raw) ? raw : [];
  }
  return historyCache;
}

function pushHistory(entry) {
  const list = loadHistory();
  list.unshift({
    id: randomUUID(),
    at: Date.now(),
    ...entry,
  });
  if (list.length > 200) list.length = 200;
  try { writeJson(HISTORY_FILE, list); } catch {}
}

function maskUri(uri) {
  if (!uri) return "";
  return String(uri).replace(/:\/\/([^:@/\s]+):([^@/\s]+)@/g, "://$1:••••@");
}

function sanitizeConnForClient(conn) {
  const decUri = conn.uri ? decrypt(conn.uri) : "";
  const hasPassword = Boolean(conn.password) || /:\/\/[^:@/\s]+:[^@/\s]+@/.test(decUri);
  return {
    id: conn.id,
    name: conn.name,
    type: conn.type,
    group: conn.group || "默认",
    host: conn.host || "",
    port: conn.port || undefined,
    user: conn.user || "",
    database: conn.database || "",
    filePath: conn.filePath || "",
    authSource: conn.authSource || "",
    uriMasked: decUri ? maskUri(decUri) : "",
    hasUri: Boolean(decUri),
    hasPassword,
    ssl: !!conn.ssl,
    readOnly: conn.readOnly !== false,
    createdAt: conn.createdAt || 0,
    updatedAt: conn.updatedAt || 0,
  };
}

function decryptConnForDriver(conn) {
  return {
    ...conn,
    password: conn.password ? decrypt(conn.password) : "",
    uri: conn.uri ? decrypt(conn.uri) : "",
  };
}

function loadConnectionsRaw() {
  const list = readJson(CONNECTIONS_FILE, []);
  return Array.isArray(list) ? list : [];
}

function saveConnectionsRaw(list) {
  writeJson(CONNECTIONS_FILE, list);
}

function findConnection(ref) {
  const key = String(ref || "").trim();
  if (!key) return null;
  const list = loadConnectionsRaw();
  return list.find((c) => c.id === key || c.name === key) || null;
}

const DEFAULT_PORTS = {
  mysql: 3306,
  postgres: 5432,
  mongodb: 27017,
  redis: 6379,
};

function buildStoredConnection(body, existing = null) {
  const { type } = getDriver(body.type || existing?.type);
  const name = String(body.name ?? existing?.name ?? "").trim();
  if (!name) throw Object.assign(new Error("连接名称不能为空"), { statusCode: 400 });

  const id = existing?.id || `db-${randomUUID().replace(/-/g, "").slice(0, 16)}`;
  const now = Date.now();
  const clearPassword = body.clearPassword === true;
  const clearUri = body.clearUri === true;

  let encPassword = existing?.password || "";
  if (clearPassword) encPassword = "";
  else if (typeof body.password === "string" && body.password.length > 0) {
    encPassword = encrypt(body.password);
  }

  let encUri = existing?.uri || "";
  if (clearUri) encUri = "";
  else if (typeof body.uri === "string" && body.uri.trim().length > 0) {
    encUri = encrypt(body.uri.trim());
  }

  const filePath = type === "sqlite"
    ? String(body.filePath ?? body.database ?? existing?.filePath ?? "").trim()
    : "";
  if (type === "sqlite" && !filePath && !encUri) {
    throw Object.assign(new Error("SQLite 连接必须指定数据库文件路径"), { statusCode: 400 });
  }

  const rawPort = body.port !== undefined && body.port !== "" ? Number(body.port) : existing?.port;
  const port = type === "sqlite"
    ? undefined
    : (Number.isInteger(Number(rawPort)) && Number(rawPort) > 0 && Number(rawPort) <= 65535
        ? Number(rawPort)
        : DEFAULT_PORTS[type]);

  return {
    id,
    name,
    type,
    group: String(body.group ?? existing?.group ?? "默认").trim() || "默认",
    host: type === "sqlite" ? "" : String(body.host ?? existing?.host ?? "127.0.0.1").trim(),
    port,
    user: type === "sqlite" ? "" : String(body.user ?? existing?.user ?? "").trim(),
    password: encPassword,
    database: type === "sqlite"
      ? ""
      : String(body.database ?? existing?.database ?? (type === "redis" ? "0" : "")).trim(),
    filePath,
    authSource: String(body.authSource ?? existing?.authSource ?? "").trim(),
    uri: encUri,
    ssl: body.ssl !== undefined ? Boolean(body.ssl) : Boolean(existing?.ssl),
    readOnly: body.readOnly !== undefined ? Boolean(body.readOnly) : (existing ? existing.readOnly !== false : true),
    createdAt: existing?.createdAt || now,
    updatedAt: now,
  };
}

function scanSqliteFiles(rootDir, maxDepth = 3, maxResults = 60) {
  const base = path.resolve(String(rootDir || "").trim() || process.cwd());
  if (!existsSync(base)) throw Object.assign(new Error(`目录不存在: ${base}`), { statusCode: 400 });
  const results = [];
  const exts = new Set([".db", ".sqlite", ".sqlite3", ".db3"]);
  const skipDirs = new Set(["node_modules", ".git", "dist", "dist-demo", ".next", "target", "__pycache__", ".venv"]);

  function walk(dir, depth) {
    if (results.length >= maxResults || depth > maxDepth) return;
    let entries;
    try { entries = readdirSync(dir, { withFileTypes: true }); }
    catch { return; }
    for (const ent of entries) {
      if (results.length >= maxResults) break;
      const full = path.join(dir, ent.name);
      if (ent.isDirectory()) {
        if (!skipDirs.has(ent.name)) walk(full, depth + 1);
      } else if (ent.isFile()) {
        const ext = path.extname(ent.name).toLowerCase();
        if (exts.has(ext)) {
          let sizeBytes = 0;
          try { sizeBytes = statSync(full).size; } catch {}
          results.push({ name: ent.name, filePath: full, sizeBytes });
        }
      }
    }
  }
  walk(base, 0);
  return results;
}

/* ---------------- HTTP 基础 ---------------- */
const API_TOKEN = randomBytes(24).toString("hex");

function json(res, obj, status = 200) {
  const body = JSON.stringify(obj);
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "Content-Length": Buffer.byteLength(body),
  });
  res.end(body);
}

function readBody(req, maxBytes = 1024 * 1024, timeoutMs = 30000) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let len = 0;
    let settled = false;
    const finish = (err, value) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      chunks.length = 0;
      if (err) {
        req.resume();
        reject(err);
      } else resolve(value);
    };
    const fail = (message, statusCode) => finish(Object.assign(new Error(message), { statusCode }));
    const timer = setTimeout(() => fail("请求体接收超时", 408), timeoutMs);
    req.on("data", (c) => {
      if (settled) return;
      len += c.length;
      if (len > maxBytes) {
        fail(`请求体过大 (超过 ${maxBytes} 字节限制)`, 413);
        return;
      }
      chunks.push(c);
    });
    req.on("end", () => {
      if (settled) return;
      let body;
      try {
        const str = Buffer.concat(chunks).toString("utf8").trim();
        body = str ? JSON.parse(str) : {};
      } catch {
        fail("请求体 JSON 格式错误", 400);
        return;
      }
      if (!body || typeof body !== "object" || Array.isArray(body)) {
        fail("请求体必须是 JSON 对象", 400);
        return;
      }
      finish(null, body);
    });
    req.on("aborted", () => fail("请求体接收中断", 400));
    req.on("close", () => {
      if (!settled) fail("请求体未接收完成", 400);
    });
    req.on("error", (err) => finish(err));
  });
}

function isAllowedOrigin(origin) {
  if (!origin) return true;
  if (origin === "null") return true;
  return /^(?:file:\/\/|vscode-file:\/\/|vscode-webview:\/\/|agy-file:\/\/|app:\/\/|https?:\/\/(?:127\.0\.0\.1|localhost)(?::\d+)?$)/i.test(origin);
}

function resolveConnFromRequest(body) {
  const ref = body.connection || body.id || body.name;
  const raw = findConnection(ref);
  if (!raw) {
    throw Object.assign(new Error(`未找到数据库连接: ${ref || "(空)"}`), { statusCode: 404 });
  }
  return decryptConnForDriver(raw);
}

async function handleHttpRequest(req, res) {
  const origin = req.headers.origin;
  if (origin && isAllowedOrigin(origin)) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Vary", "Origin");
  }
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, X-Agy-Db-Token");
  res.setHeader("Access-Control-Allow-Methods", "GET,POST,PUT,DELETE,OPTIONS");
  if (req.headers["access-control-request-private-network"] === "true") {
    res.setHeader("Access-Control-Allow-Private-Network", "true");
  }
  if (req.method === "OPTIONS") {
    res.writeHead(204);
    return res.end();
  }

  let u;
  try {
    u = new URL(req.url, "http://127.0.0.1");
  } catch {
    return json(res, { ok: false, error: "Invalid request URL" }, 400);
  }
  const p = u.pathname;
  const method = req.method;
  const reqToken = String(req.headers["x-agy-db-token"] || "");
  if (p !== "/api/status" && reqToken !== API_TOKEN) {
    return json(res, { ok: false, error: "Unauthorized: missing or invalid X-Agy-Db-Token" }, 401);
  }

  try {
    if (p === "/api/status" && method === "GET") {
      return json(res, {
        ok: true,
        version: "1.0.0",
        drivers: DRIVER_TYPES,
        connections: loadConnectionsRaw().length,
        uptime: Math.floor(process.uptime()),
      });
    }

    /* ---- 连接管理 CRUD ---- */
    if (p === "/api/connections" && method === "GET") {
      const list = loadConnectionsRaw().map(sanitizeConnForClient);
      return json(res, { ok: true, connections: list, drivers: DRIVER_TYPES });
    }

    if (p === "/api/connections" && method === "POST") {
      const b = await readBody(req);
      const list = loadConnectionsRaw();
      const next = buildStoredConnection(b, null);
      if (list.some((c) => c.name === next.name)) {
        return json(res, { ok: false, error: `连接名称 "${next.name}" 已存在` }, 409);
      }
      list.push(next);
      saveConnectionsRaw(list);
      audit({ action: "connection-add", id: next.id, name: next.name, type: next.type });
      return json(res, {
        ok: true,
        connection: sanitizeConnForClient(next),
        connections: list.map(sanitizeConnForClient),
      });
    }

    if (p === "/api/connections" && method === "PUT") {
      const b = await readBody(req);
      const list = loadConnectionsRaw();
      const ref = b.id || b.oldName || b.name;
      const idx = list.findIndex((c) => c.id === ref || c.name === ref);
      if (idx < 0) return json(res, { ok: false, error: "未找到要修改的连接" }, 404);
      const existing = list[idx];
      const next = buildStoredConnection(b, existing);
      if (list.some((c, i) => i !== idx && c.name === next.name)) {
        return json(res, { ok: false, error: `连接名称 "${next.name}" 已存在` }, 409);
      }
      list[idx] = next;
      saveConnectionsRaw(list);
      await closeAllConnections(existing.id);
      audit({ action: "connection-edit", id: next.id, name: next.name, type: next.type });
      return json(res, {
        ok: true,
        connection: sanitizeConnForClient(next),
        connections: list.map(sanitizeConnForClient),
      });
    }

    if (p === "/api/connections" && method === "DELETE") {
      const b = await readBody(req);
      const ref = String(b.id || b.name || "").trim();
      const list = loadConnectionsRaw();
      const target = list.find((c) => c.id === ref || c.name === ref);
      if (!target) return json(res, { ok: false, error: "未找到连接" }, 404);
      const nextList = list.filter((c) => c.id !== target.id);
      saveConnectionsRaw(nextList);
      await closeAllConnections(target.id);
      audit({ action: "connection-delete", id: target.id, name: target.name });
      return json(res, { ok: true, connections: nextList.map(sanitizeConnForClient) });
    }

    if (p === "/api/connections/test" && method === "POST") {
      const b = await readBody(req);
      let conn;
      if (b.connection || (b.id && !b.type)) {
        conn = resolveConnFromRequest(b);
      } else {
        const existing = b.id ? findConnection(b.id) : null;
        const built = buildStoredConnection({ ...b, name: b.name || "__test__" }, existing);
        conn = decryptConnForDriver(built);
      }
      const { driver } = getDriver(conn.type);
      const resTest = await driver.testConnection(conn);
      return json(res, resTest);
    }

    if (p === "/api/connections/scan-sqlite" && method === "POST") {
      const b = await readBody(req);
      const files = scanSqliteFiles(b.dir || homedir(), 3, 60);
      return json(res, { ok: true, files });
    }

    /* ---- 数据库浏览与查询 ---- */
    if (p === "/api/db/databases" && method === "POST") {
      const b = await readBody(req);
      const conn = resolveConnFromRequest(b);
      const { driver } = getDriver(conn.type);
      const databases = await driver.listDatabases(conn);
      return json(res, { ok: true, databases });
    }

    if (p === "/api/db/tables" && method === "POST") {
      const b = await readBody(req);
      const conn = resolveConnFromRequest(b);
      const { driver } = getDriver(conn.type);
      const tables = await driver.listTables(conn, {
        database: b.database,
        search: b.search || "",
      });
      return json(res, { ok: true, tables });
    }

    if (p === "/api/db/describe" && method === "POST") {
      const b = await readBody(req);
      const conn = resolveConnFromRequest(b);
      const { driver } = getDriver(conn.type);
      const meta = await driver.describeTable(conn, {
        database: b.database,
        table: b.table,
      });
      return json(res, { ok: true, ...meta });
    }

    if (p === "/api/db/preview" && method === "POST") {
      const b = await readBody(req);
      const conn = resolveConnFromRequest(b);
      const { driver } = getDriver(conn.type);
      const result = await driver.previewData(conn, {
        database: b.database,
        table: b.table,
        page: b.page,
        pageSize: b.pageSize,
        sortBy: b.sortBy || "",
        sortDir: b.sortDir || "",
        search: b.search || "",
        where: b.where || "",
      });
      return json(res, { ok: true, ...result });
    }

    if (p === "/api/db/query" && method === "POST") {
      const b = await readBody(req);
      const conn = resolveConnFromRequest(b);
      const { driver } = getDriver(conn.type);
      const result = await driver.executeQuery(conn, {
        database: b.database,
        query: b.query,
        allowWrite: Boolean(b.allowWrite),
        limit: b.limit,
      });
      if (result.ok) {
        pushHistory({
          connection: conn.name,
          type: conn.type,
          database: b.database || conn.database || "",
          query: String(b.query || "").slice(0, 2000),
          rowCount: result.rowCount ?? 0,
          executionMs: result.executionMs ?? 0,
          readOnly: result.isReadOnly !== false,
          source: b.source || "ui",
          ok: true,
        });
        audit({
          action: "db-query",
          connection: conn.name,
          type: conn.type,
          readOnly: result.isReadOnly !== false,
          source: b.source || "ui",
          rowCount: result.rowCount ?? 0,
          ok: true,
        });
        return json(res, result);
      }
      if (!result.needsConfirmation) {
        pushHistory({
          connection: conn.name,
          type: conn.type,
          database: b.database || conn.database || "",
          query: String(b.query || "").slice(0, 2000),
          error: result.error || "执行失败",
          source: b.source || "ui",
          ok: false,
        });
        audit({
          action: "db-query-blocked",
          connection: conn.name,
          type: conn.type,
          error: result.error || "",
          source: b.source || "ui",
          ok: false,
        });
      }
      return json(res, result, result.needsConfirmation ? 200 : 400);
    }

    if (p === "/api/history" && method === "GET") {
      return json(res, { ok: true, history: loadHistory() });
    }

    if (p === "/api/history" && method === "DELETE") {
      historyCache = [];
      writeJson(HISTORY_FILE, []);
      return json(res, { ok: true });
    }

    /* ---- 受控删库 / 删表 / 清空表 ---- */
    if (p === "/api/db/drop-database" && method === "POST") {
      const b = await readBody(req);
      const conn = resolveConnFromRequest(b);
      if (conn.readOnly !== false) {
        return json(res, { ok: false, error: "当前连接处于只读保护模式，禁止删库；如需执行请在连接配置中关闭「只读保护」" }, 403);
      }
      const targetDb = String(b.database || "").trim();
      if (!targetDb || b.confirmName !== targetDb) {
        return json(res, { ok: false, error: "确认名称与目标数据库名称不一致，已取消删库" }, 400);
      }
      const { driver } = getDriver(conn.type);
      const result = await driver.dropDatabase(conn, { database: targetDb });
      audit({ action: "db-drop-database", connection: conn.name, type: conn.type, database: targetDb, ok: true });
      return json(res, result);
    }

    if (p === "/api/db/drop-table" && method === "POST") {
      const b = await readBody(req);
      const conn = resolveConnFromRequest(b);
      if (conn.readOnly !== false) {
        return json(res, { ok: false, error: "当前连接处于只读保护模式，禁止删表/删对象；如需执行请在连接配置中关闭「只读保护」" }, 403);
      }
      const targetTable = String(b.table || "").trim();
      if (!targetTable || b.confirmName !== targetTable) {
        return json(res, { ok: false, error: "确认名称与目标对象名称不一致，已取消删除" }, 400);
      }
      const { driver } = getDriver(conn.type);
      const result = await driver.dropTable(conn, { database: b.database, table: targetTable });
      audit({ action: "db-drop-table", connection: conn.name, type: conn.type, database: b.database || "", table: targetTable, ok: true });
      return json(res, result);
    }

    if (p === "/api/db/truncate-table" && method === "POST") {
      const b = await readBody(req);
      const conn = resolveConnFromRequest(b);
      if (conn.readOnly !== false) {
        return json(res, { ok: false, error: "当前连接处于只读保护模式，禁止清空数据；如需执行请在连接配置中关闭「只读保护」" }, 403);
      }
      const targetTable = String(b.table || "").trim();
      if (!targetTable || b.confirmName !== targetTable) {
        return json(res, { ok: false, error: "确认名称与目标表名不一致，已取消清空" }, 400);
      }
      const { driver } = getDriver(conn.type);
      const result = await driver.truncateTable(conn, { database: b.database, table: targetTable });
      audit({ action: "db-truncate-table", connection: conn.name, type: conn.type, database: b.database || "", table: targetTable, ok: true });
      return json(res, result);
    }

    /* ---- Token 优化专用聚合端点 ---- */
    if (p === "/api/db/schema-overview" && method === "POST") {
      const b = await readBody(req);
      const conn = resolveConnFromRequest(b);
      const { driver } = getDriver(conn.type);
      const limit = Math.max(1, Math.min(80, Number(b.limit) || 30));
      const tables = await driver.listTables(conn, {
        database: b.database,
        search: b.search || "",
      });
      const slice = tables.slice(0, limit);
      const overview = [];
      for (const t of slice) {
        if (conn.type === "redis") {
          overview.push({
            name: t.name,
            type: t.type,
            ttl: t.ttl,
          });
          continue;
        }
        try {
          const meta = await driver.describeTable(conn, { database: b.database, table: t.name });
          overview.push({
            name: t.name,
            type: t.type,
            ...(b.includeCounts ? { rows: meta.stats?.rowCount ?? t.rows ?? null } : {}),
            columns: (meta.columns || []).map((c) => `${c.name}(${c.type || "?"}${c.pk ? " PK" : ""})`),
          });
        } catch (err) {
          overview.push({ name: t.name, type: t.type, error: err.message });
        }
      }
      return json(res, {
        ok: true,
        totalTables: tables.length,
        shown: overview.length,
        truncated: tables.length > limit,
        tables: overview,
      });
    }

    if (p === "/api/db/batch-query" && method === "POST") {
      const b = await readBody(req);
      const conn = resolveConnFromRequest(b);
      const queries = Array.isArray(b.queries) ? b.queries : [];
      if (queries.length === 0) {
        return json(res, { ok: false, error: "queries 必须是非空数组" }, 400);
      }
      if (queries.length > 10) {
        return json(res, { ok: false, error: "单次批量查询最多支持 10 条语句" }, 400);
      }
      const { driver } = getDriver(conn.type);
      const limitPerQuery = Math.max(1, Math.min(200, Number(b.limitPerQuery) || 50));
      const stopOnError = Boolean(b.stopOnError);
      const results = [];
      for (const q of queries) {
        const sqlText = String(q || "").trim();
        try {
          const r = await driver.executeQuery(conn, {
            database: b.database,
            query: sqlText,
            allowWrite: false,
            limit: limitPerQuery,
          });
          if (!r.ok) {
            results.push({ query: sqlText, ok: false, error: r.error || r.warning || "查询被拦截" });
            if (stopOnError) break;
          } else {
            results.push({
              query: sqlText,
              ok: true,
              columns: r.columns || [],
              rows: r.rows || [],
              rowCount: r.rowCount ?? 0,
              truncated: Boolean(r.truncated),
              executionMs: r.executionMs ?? 0,
            });
          }
        } catch (err) {
          results.push({ query: sqlText, ok: false, error: err.message });
          if (stopOnError) break;
        }
      }
      audit({ action: "db-batch-query", connection: conn.name, type: conn.type, count: results.length, source: b.source || "mcp" });
      return json(res, { ok: true, results });
    }

    if (p === "/api/db/quick-stats" && method === "POST") {
      const b = await readBody(req);
      const conn = resolveConnFromRequest(b);
      const table = String(b.table || "").trim();
      if (!table) return json(res, { ok: false, error: "请指定表/集合/Key 名称" }, 400);
      const { driver } = getDriver(conn.type);
      const meta = await driver.describeTable(conn, { database: b.database, table });
      if (conn.type === "redis" || conn.type === "mongodb") {
        return json(res, {
          ok: true,
          table,
          kind: meta.kind,
          stats: meta.stats || {},
          columns: (meta.columns || []).slice(0, 20),
        });
      }
      const reqCols = Array.isArray(b.columns) && b.columns.length > 0
        ? b.columns.filter((c) => (meta.columns || []).some((mc) => mc.name === c)).slice(0, 8)
        : [];
      const qt = conn.type === "mysql"
        ? `${quoteIdent(b.database || conn.database, "mysql")}.${quoteIdent(table, "mysql")}`
        : conn.type === "postgres"
          ? (() => {
              const sp = splitPgTableName(table);
              return `${quoteIdent(sp.schema, "postgres")}.${quoteIdent(sp.table, "postgres")}`;
            })()
          : quoteIdent(table, "sqlite");
      const dialect = conn.type;
      const selectParts = ["COUNT(*) AS total_rows"];
      for (const c of reqCols) {
        const qc = quoteIdent(c, dialect);
        const aliasBase = c.replace(/[^A-Za-z0-9_]/g, "_");
        selectParts.push(`COUNT(${qc}) AS ${quoteIdent(`nn_${aliasBase}`, dialect)}`);
        selectParts.push(`COUNT(DISTINCT ${qc}) AS ${quoteIdent(`dist_${aliasBase}`, dialect)}`);
        selectParts.push(`MIN(${qc}) AS ${quoteIdent(`min_${aliasBase}`, dialect)}`);
        selectParts.push(`MAX(${qc}) AS ${quoteIdent(`max_${aliasBase}`, dialect)}`);
      }
      const sql = `SELECT ${selectParts.join(", ")} FROM ${qt}`;
      const qRes = await driver.executeQuery(conn, {
        database: b.database,
        query: sql,
        allowWrite: false,
        limit: 1,
      });
      const row = qRes.rows?.[0] || {};
      const colStats = reqCols.map((c) => {
        const aliasBase = c.replace(/[^A-Za-z0-9_]/g, "_");
        const total = Number(row.total_rows ?? 0);
        const nonNull = Number(row[`nn_${aliasBase}`] ?? 0);
        return {
          column: c,
          nonNull,
          nulls: Math.max(0, total - nonNull),
          distinct: Number(row[`dist_${aliasBase}`] ?? 0),
          min: row[`min_${aliasBase}`] ?? null,
          max: row[`max_${aliasBase}`] ?? null,
        };
      });
      return json(res, {
        ok: true,
        table,
        totalRows: Number(row.total_rows ?? meta.stats?.rowCount ?? 0),
        columnCount: meta.columns?.length ?? 0,
        indexCount: meta.indexes?.length ?? 0,
        columnStats: colStats,
      });
    }

    return json(res, { ok: false, error: "not found" }, 404);
  } catch (e) {
    return json(res, { ok: false, error: String(e?.message || e) }, e?.statusCode || 500);
  }
}

const server = http.createServer((req, res) => {
  handleHttpRequest(req, res).catch((err) => {
    console.error("[agy-db] request error:", err?.message || err);
    if (res.destroyed) return;
    if (!res.headersSent) {
      try {
        json(res, { ok: false, error: "Internal server error" }, 500);
        return;
      } catch {}
    }
    res.destroy();
  });
});

const envPort = process.env.AGY_DB_PORT;
const PREFERRED_PORT = envPort !== undefined && envPort !== "" && Number.isInteger(Number(envPort)) && Number(envPort) >= 0
  ? Number(envPort)
  : 18762;
function listenWithFallback(portToTry) {
  server.once("error", (e) => {
    if (e.code === "EADDRINUSE" && portToTry !== 0) {
      console.warn(`[agy-db] 端口 ${portToTry} 已被占用，改用随机本地端口`);
      listenWithFallback(0);
      return;
    }
    console.error("[agy-db] server error:", e.message);
    process.exit(1);
  });
  server.listen(portToTry, "127.0.0.1", () => {
    const addr = server.address();
    const actualPort = typeof addr === "object" && addr ? addr.port : portToTry;
    try {
      writeFileSync(PORT_FILE, JSON.stringify({ port: actualPort, pid: process.pid, token: API_TOKEN }));
    } catch {}
    console.log("[agy-db] API 监听 http://127.0.0.1:" + actualPort);
  });
}
listenWithFallback(PREFERRED_PORT);

let shuttingDown = false;
async function shutdown(sig) {
  if (shuttingDown) return;
  shuttingDown = true;
  console.log("[agy-db] 收到 " + sig + "，关闭数据库连接池...");
  try { await closeAllConnections(); } catch {}
  try { server.close(); } catch {}
  process.exit(0);
}
process.on("SIGTERM", () => void shutdown("SIGTERM"));
process.on("SIGINT", () => void shutdown("SIGINT"));
process.on("SIGHUP", () => void shutdown("SIGHUP"));
process.on("disconnect", () => void shutdown("disconnect"));

setInterval(() => {}, 1 << 30);
