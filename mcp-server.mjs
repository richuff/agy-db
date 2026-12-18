#!/usr/bin/env node
/**
 * mcp-server.mjs — agy-db MCP 服务端（Stdio JSON-RPC 2.0）
 *
 * 与 Antigravity 深度联动：
 * 1. 读取 sidecars/db-panel/port.json（带 mtime 缓存）并代理调用本地 HTTP API。
 * 2. 提供只读优先、受控查询的 db_* 工具集，共享与侧边栏 UI 相同的连接配置与查询审计历史。
 */
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let cachedApiConfig = null;
let cachedPortMtime = -1;
function getApiConfig() {
  const portFile = path.join(__dirname, "sidecars", "db-panel", "port.json");
  try {
    if (fs.existsSync(portFile)) {
      const mtime = fs.statSync(portFile).mtimeMs;
      if (cachedApiConfig !== null && mtime === cachedPortMtime) return cachedApiConfig;
      const data = JSON.parse(fs.readFileSync(portFile, "utf8"));
      cachedApiConfig = {
        port: data.port || Number(process.env.AGY_DB_PORT) || 18762,
        token: typeof data.token === "string" ? data.token : "",
      };
      cachedPortMtime = mtime;
      return cachedApiConfig;
    }
  } catch {}
  return { port: Number(process.env.AGY_DB_PORT) || 18762, token: "" };
}

function apiRequest(method, pathname, body = null, timeoutMs = 60000) {
  const { port, token } = getApiConfig();
  return new Promise((resolve, reject) => {
    const payload = body ? JSON.stringify(body) : null;
    let settled = false;
    let response;
    let timer;
    const finish = (err, value) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      if (err) reject(err);
      else resolve(value);
    };
    const req = http.request({
      hostname: "127.0.0.1",
      port,
      path: pathname,
      method,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        ...(token ? { "X-Agy-Db-Token": token } : {}),
        ...(payload ? { "Content-Length": Buffer.byteLength(payload) } : {}),
      },
    }, (res) => {
      response = res;
      let data = "";
      let bytes = 0;
      res.setEncoding("utf8");
      res.on("data", (chunk) => {
        if (settled) return;
        bytes += Buffer.byteLength(chunk);
        if (bytes > 32 * 1024 * 1024) {
          finish(new Error("agy-db 后端响应超过 32 MiB 限制"));
          res.destroy();
          req.destroy();
          return;
        }
        data += chunk;
      });
      res.on("end", () => {
        let parsed;
        try { parsed = JSON.parse(data || "{}"); }
        catch { parsed = { ok: false, error: data || `HTTP ${res.statusCode}` }; }
        finish(null, parsed);
      });
      res.on("error", (err) => finish(new Error(`agy-db 后端响应失败: ${err.message}`)));
      res.on("aborted", () => finish(new Error("agy-db 后端响应中途断开")));
      res.on("close", () => {
        if (!res.complete) finish(new Error("agy-db 后端响应未完成"));
      });
    });
    req.on("error", (err) => finish(new Error(`无法连接 agy-db 后端服务 (127.0.0.1:${port}): ${err.message}`)));
    timer = setTimeout(() => {
      finish(new Error("请求 agy-db 后端服务超时"));
      response?.destroy();
      req.destroy();
    }, timeoutMs);
    if (payload) req.write(payload);
    req.end();
  });
}

function getToolDefinitions() {
  return [
    {
      name: "db_list_connections",
      description: "List all saved database connections (SQLite, MySQL, PostgreSQL, MongoDB, Redis). Credentials are never returned.",
      inputSchema: { type: "object", properties: {} },
    },
    {
      name: "db_test_connection",
      description: "Test connectivity and measure latency for a saved database connection.",
      inputSchema: {
        type: "object",
        properties: {
          connection: { type: "string", description: "Connection name or ID" },
        },
        required: ["connection"],
      },
    },
    {
      name: "db_list_databases",
      description: "List databases/schemas (or Redis DB indexes) on a saved connection.",
      inputSchema: {
        type: "object",
        properties: {
          connection: { type: "string", description: "Connection name or ID" },
        },
        required: ["connection"],
      },
    },
    {
      name: "db_list_tables",
      description: "List tables/views (SQL), collections (MongoDB), or scanned keys (Redis) in a connection/database.",
      inputSchema: {
        type: "object",
        properties: {
          connection: { type: "string", description: "Connection name or ID" },
          database: { type: "string", description: "Optional database name or Redis DB index" },
          search: { type: "string", description: "Optional table/collection/key pattern filter" },
        },
        required: ["connection"],
      },
    },
    {
      name: "db_describe_table",
      description: "Inspect columns, data types, keys, indexes, DDL (SQL), inferred schema (MongoDB), or key metadata (Redis).",
      inputSchema: {
        type: "object",
        properties: {
          connection: { type: "string", description: "Connection name or ID" },
          table: { type: "string", description: "Table, collection, or Redis key name" },
          database: { type: "string", description: "Optional database name" },
        },
        required: ["connection", "table"],
      },
    },
    {
      name: "db_preview_data",
      description: "Paginated browse of table rows, MongoDB documents, or Redis keys/values.",
      inputSchema: {
        type: "object",
        properties: {
          connection: { type: "string", description: "Connection name or ID" },
          table: { type: "string", description: "Table, collection, or Redis key / pattern (e.g. '*')" },
          database: { type: "string", description: "Optional database name" },
          page: { type: "number", description: "1-based page number (default 1)" },
          pageSize: { type: "number", description: "Rows per page (default 25, max 200)" },
          search: { type: "string", description: "Keyword filter" },
          where: { type: "string", description: "Optional SQL WHERE expression or MongoDB filter JSON" },
          sortBy: { type: "string", description: "Column/field to sort by" },
          sortDir: { type: "string", enum: ["asc", "desc"] },
        },
        required: ["connection", "table"],
      },
    },
    {
      name: "db_query",
      description: "Execute a single read-only SQL query, MongoDB JSON command, or Redis read command. Read-only by default; controlled writes require connection readOnly=false and allowWrite=true.",
      inputSchema: {
        type: "object",
        properties: {
          connection: { type: "string", description: "Connection name or ID" },
          query: { type: "string", description: "SQL statement, MongoDB JSON command, or Redis command" },
          database: { type: "string", description: "Optional database name" },
          limit: { type: "number", description: "Max rows returned (default 100, max 1000)" },
          allowWrite: { type: "boolean", description: "Explicitly allow controlled write when connection is not readOnly (default false)" },
          maxOutputChars: { type: "number", description: "Truncate formatted output beyond this length (default 8000)" },
        },
        required: ["connection", "query"],
      },
    },
    {
      name: "db_history",
      description: "List recent query executions recorded by agy-db.",
      inputSchema: {
        type: "object",
        properties: {
          limit: { type: "number", description: "Max entries to return (default 20)" },
          connection: { type: "string", description: "Optional connection name filter" },
        },
      },
    },
  ];
}

function clampMaxChars(val) {
  const n = Number(val);
  if (!Number.isFinite(n) || n <= 0) return 8000;
  return Math.max(500, Math.min(50000, Math.floor(n)));
}

function truncateText(str, maxChars) {
  if (!str || str.length <= maxChars) return str;
  const head = Math.floor(maxChars * 0.6);
  const tail = maxChars - head;
  return `${str.slice(0, head)}\n...[truncated ${str.length - maxChars} chars]...\n${str.slice(-tail)}`;
}

async function handleToolCall(name, args = {}) {
  switch (name) {
    case "db_list_connections": {
      const res = await apiRequest("GET", "/api/connections");
      if (!res.ok) throw new Error(res.error || "获取连接列表失败");
      return { connections: res.connections || [] };
    }
    case "db_test_connection": {
      if (!args.connection) throw new Error("缺少参数: connection");
      const res = await apiRequest("POST", "/api/connections/test", { connection: args.connection });
      if (!res.ok) throw new Error(res.error || "连接测试失败");
      return res;
    }
    case "db_list_databases": {
      if (!args.connection) throw new Error("缺少参数: connection");
      const res = await apiRequest("POST", "/api/db/databases", { connection: args.connection });
      if (!res.ok) throw new Error(res.error || "获取数据库列表失败");
      return { databases: res.databases || [] };
    }
    case "db_list_tables": {
      if (!args.connection) throw new Error("缺少参数: connection");
      const res = await apiRequest("POST", "/api/db/tables", {
        connection: args.connection,
        database: args.database,
        search: args.search || "",
      });
      if (!res.ok) throw new Error(res.error || "获取表/集合列表失败");
      return { tables: res.tables || [] };
    }
    case "db_describe_table": {
      if (!args.connection || !args.table) throw new Error("缺少参数: connection 或 table");
      const res = await apiRequest("POST", "/api/db/describe", {
        connection: args.connection,
        database: args.database,
        table: args.table,
      });
      if (!res.ok) throw new Error(res.error || "获取表结构失败");
      return res;
    }
    case "db_preview_data": {
      if (!args.connection || !args.table) throw new Error("缺少参数: connection 或 table");
      const pageSize = Math.min(200, Math.max(1, Number(args.pageSize) || 25));
      const res = await apiRequest("POST", "/api/db/preview", {
        connection: args.connection,
        database: args.database,
        table: args.table,
        page: args.page || 1,
        pageSize,
        search: args.search || "",
        where: args.where || "",
        sortBy: args.sortBy || "",
        sortDir: args.sortDir || "",
      });
      if (!res.ok) throw new Error(res.error || "预览数据失败");
      return res;
    }
    case "db_query": {
      if (!args.connection || !args.query) throw new Error("缺少参数: connection 或 query");
      const res = await apiRequest("POST", "/api/db/query", {
        connection: args.connection,
        database: args.database,
        query: args.query,
        limit: Math.min(1000, Math.max(1, Number(args.limit) || 100)),
        allowWrite: Boolean(args.allowWrite),
        source: "mcp",
      });
      if (res.needsConfirmation) {
        throw new Error(`${res.summary}: ${res.warning}（如需受控执行且连接已解除只读保护，请传 allowWrite: true）`);
      }
      if (!res.ok) throw new Error(res.error || "执行查询失败");
      return res;
    }
    case "db_history": {
      const res = await apiRequest("GET", "/api/history");
      if (!res.ok) throw new Error(res.error || "获取查询历史失败");
      let list = res.history || [];
      if (args.connection) {
        const q = String(args.connection).toLowerCase();
        list = list.filter((h) => String(h.connection || "").toLowerCase().includes(q));
      }
      const limit = Math.max(1, Math.min(100, Number(args.limit) || 20));
      return { history: list.slice(0, limit) };
    }
    default:
      throw Object.assign(new Error(`未知工具: ${name}`), { rpcCode: -32602 });
  }
}

function formatResult(value, maxChars) {
  const jsonText = truncateText(JSON.stringify(value), clampMaxChars(maxChars));
  return {
    structuredContent: value,
    content: [{ type: "text", text: jsonText }],
  };
}

function sendResponse(id, result) {
  try {
    process.stdout.write(JSON.stringify({ jsonrpc: "2.0", id, result }) + "\n");
  } catch {}
}

function sendError(id, code, message) {
  try {
    process.stdout.write(JSON.stringify({ jsonrpc: "2.0", id, error: { code, message } }) + "\n");
  } catch {}
}

async function handleMessage(msg) {
  if (!msg || typeof msg !== "object") return;
  const { id, method, params } = msg;

  if (method === "notifications/initialized" || method === "notifications/cancelled") return;
  if (method === "ping") return sendResponse(id, {});
  if (method === "initialize") {
    return sendResponse(id, {
      protocolVersion: "2024-11-05",
      capabilities: { tools: { listChanged: false } },
      serverInfo: { name: "db-viewer", version: "1.0.0" },
    });
  }
  if (method === "tools/list") {
    return sendResponse(id, { tools: getToolDefinitions() });
  }
  if (method === "tools/call") {
    const { name, arguments: toolArgs } = params || {};
    try {
      const result = await handleToolCall(name, toolArgs || {});
      sendResponse(id, formatResult(result, toolArgs?.maxOutputChars));
    } catch (err) {
      if (err && err.rpcCode) {
        sendError(id, err.rpcCode, err.message);
      } else {
        sendResponse(id, {
          isError: true,
          content: [{ type: "text", text: "执行错误: " + err.message }],
        });
      }
    }
    return;
  }
  if (id !== undefined) {
    sendError(id, -32601, `Method not found: ${method}`);
  }
}

function dispatchMessage(raw) {
  let msg;
  try {
    msg = JSON.parse(raw);
  } catch (e) {
    sendError(null, -32700, "Parse error: " + e.message);
    return;
  }
  handleMessage(msg).catch((err) => {
    if (msg && msg.id !== undefined) {
      sendError(msg.id, -32603, err?.message || "Internal error");
    }
  });
}

let inputBuffer = Buffer.alloc(0);
process.stdin.on("data", (chunk) => {
  inputBuffer = Buffer.concat([inputBuffer, chunk]);
  while (true) {
    if (inputBuffer.subarray(0, 15).toString("ascii") === "Content-Length:") {
      const headerEnd = inputBuffer.indexOf("\r\n\r\n");
      if (headerEnd === -1) break;
      const match = inputBuffer.subarray(0, headerEnd).toString("ascii").match(/Content-Length:\s*(\d+)/i);
      if (!match) {
        inputBuffer = inputBuffer.slice(headerEnd + 4);
        sendError(null, -32700, "Invalid Content-Length header");
        continue;
      }
      const len = parseInt(match[1], 10);
      const totalLen = headerEnd + 4 + len;
      if (inputBuffer.length < totalLen) break;
      const body = inputBuffer.slice(headerEnd + 4, totalLen);
      inputBuffer = inputBuffer.slice(totalLen);
      dispatchMessage(body.toString("utf8"));
    } else {
      const newlineIndex = inputBuffer.indexOf("\n");
      if (newlineIndex === -1) break;
      const line = inputBuffer.subarray(0, newlineIndex).toString("utf8").trim();
      inputBuffer = inputBuffer.slice(newlineIndex + 1);
      if (line) dispatchMessage(line);
    }
  }
});

process.on("SIGTERM", () => process.exit(0));
process.on("SIGINT", () => process.exit(0));
