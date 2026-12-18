import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawn } from "node:child_process";
import { DatabaseSync } from "node:sqlite";

test("mcp-server.mjs handles initialize, tools/list, and db_* tool calls via Content-Length and newline JSON-RPC", async (t) => {
  const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), "agy-db-mcp-data-"));
  const runtimeDir = fs.mkdtempSync(path.join(os.tmpdir(), "agy-db-mcp-run-"));
  const dbPath = path.join(dataDir, "mcp.db");
  const db = new DatabaseSync(dbPath);
  db.exec("CREATE TABLE metrics(k TEXT PRIMARY KEY, v INTEGER); INSERT INTO metrics VALUES('hits', 42),('misses', 3);");
  db.close();

  fs.cpSync(path.resolve("sidecars"), path.join(runtimeDir, "sidecars"), {
    recursive: true,
    filter: (src) => !src.endsWith("port.json"),
  });
  fs.copyFileSync(path.resolve("mcp-server.mjs"), path.join(runtimeDir, "mcp-server.mjs"));
  fs.symlinkSync(path.resolve("node_modules"), path.join(runtimeDir, "node_modules"), "junction");

  const srv = spawn(process.execPath, [path.join(runtimeDir, "sidecars", "db-panel", "server.mjs")], {
    env: { ...process.env, AGY_DB_PORT: "0", AGY_DB_DATA_DIR: dataDir },
    stdio: ["ignore", "pipe", "pipe"],
  });
  const portFile = path.join(runtimeDir, "sidecars", "db-panel", "port.json");

  let mcp;
  t.after(async () => {
    if (mcp && mcp.exitCode === null) mcp.kill("SIGTERM");
    if (srv.exitCode === null) srv.kill("SIGTERM");
    await Promise.allSettled([
      mcp ? new Promise((r) => mcp.once("exit", r)) : Promise.resolve(),
      new Promise((r) => srv.once("exit", r)),
    ]);
    fs.rmSync(dataDir, { recursive: true, force: true });
    fs.rmSync(runtimeDir, { recursive: true, force: true });
  });

  const info = await new Promise((resolve, reject) => {
    const dl = setTimeout(() => reject(new Error("server timeout")), 6000);
    const it = setInterval(() => {
      if (fs.existsSync(portFile)) {
        try {
          const p = JSON.parse(fs.readFileSync(portFile, "utf8"));
          if (p.port && p.token) { clearInterval(it); clearTimeout(dl); resolve(p); }
        } catch {}
      }
    }, 40);
  });

  await fetch(`http://127.0.0.1:${info.port}/api/connections`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Agy-Db-Token": info.token },
    body: JSON.stringify({ name: "demo-sqlite", type: "sqlite", filePath: dbPath, readOnly: true }),
  });

  mcp = spawn(process.execPath, [path.join(runtimeDir, "mcp-server.mjs")], {
    stdio: ["pipe", "pipe", "pipe"],
  });

  const pending = new Map();
  let buf = "";
  mcp.stdout.on("data", (chunk) => {
    buf += chunk.toString("utf8");
    let nl;
    while ((nl = buf.indexOf("\n")) !== -1) {
      const line = buf.slice(0, nl).trim();
      buf = buf.slice(nl + 1);
      if (!line) continue;
      const msg = JSON.parse(line);
      if (msg.id != null && pending.has(msg.id)) {
        pending.get(msg.id)(msg);
        pending.delete(msg.id);
      }
    }
  });

  const rpc = (id, method, params, framed = false) => new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`RPC timeout: ${method}`)), 5000);
    pending.set(id, (msg) => { clearTimeout(timer); resolve(msg); });
    const body = JSON.stringify({ jsonrpc: "2.0", id, method, params });
    if (framed) {
      const bytes = Buffer.byteLength(body, "utf8");
      mcp.stdin.write(`Content-Length: ${bytes}\r\n\r\n${body}`);
    } else {
      mcp.stdin.write(body + "\n");
    }
  });

  const initRes = await rpc(1, "initialize", {}, true);
  assert.equal(initRes.result.serverInfo.name, "db-viewer");

  const listTools = await rpc(2, "tools/list", {});
  assert.ok(listTools.result.tools.some((x) => x.name === "db_query"));

  const conns = await rpc(3, "tools/call", { name: "db_list_connections", arguments: {} });
  assert.equal(conns.result.structuredContent.connections[0].name, "demo-sqlite");

  const preview = await rpc(4, "tools/call", {
    name: "db_preview_data",
    arguments: { connection: "demo-sqlite", table: "metrics", sortBy: "v", sortDir: "desc" },
  });
  assert.deepEqual(preview.result.structuredContent.columns, ["k", "v"]);
  assert.equal(preview.result.structuredContent.rows[0][0], "hits");

  const queryOk = await rpc(5, "tools/call", {
    name: "db_query",
    arguments: { connection: "demo-sqlite", query: "SELECT SUM(v) AS total FROM metrics" },
  });
  assert.equal(queryOk.result.structuredContent.rows[0][0], 45);

  const queryBlocked = await rpc(6, "tools/call", {
    name: "db_query",
    arguments: { connection: "demo-sqlite", query: "DELETE FROM metrics" },
  });
  assert.equal(queryBlocked.result.isError, true);

  const namesOnly = await rpc(7, "tools/call", {
    name: "db_list_tables",
    arguments: { connection: "demo-sqlite", namesOnly: true },
  });
  assert.deepEqual(namesOnly.result.structuredContent.names, ["metrics"]);

  const overview = await rpc(8, "tools/call", {
    name: "db_schema_overview",
    arguments: { connection: "demo-sqlite", includeCounts: true },
  });
  assert.equal(overview.result.structuredContent.tables[0].name, "metrics");
  assert.equal(overview.result.structuredContent.tables[0].rows, 2);

  const stats = await rpc(9, "tools/call", {
    name: "db_quick_stats",
    arguments: { connection: "demo-sqlite", table: "metrics", columns: ["v"] },
  });
  assert.equal(stats.result.structuredContent.totalRows, 2);
  assert.equal(stats.result.structuredContent.columnStats[0].max, 42);

  const batch = await rpc(10, "tools/call", {
    name: "db_batch_query",
    arguments: {
      connection: "demo-sqlite",
      queries: ["SELECT COUNT(*) AS c FROM metrics", "SELECT MIN(v) AS m FROM metrics"],
    },
  });
  assert.equal(batch.result.structuredContent.results.length, 2);
  assert.equal(batch.result.structuredContent.results[0].rows[0][0], 2);
  assert.equal(batch.result.structuredContent.results[1].rows[0][0], 3);
});
