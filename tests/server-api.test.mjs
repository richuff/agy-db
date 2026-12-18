import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawn } from "node:child_process";
import { DatabaseSync } from "node:sqlite";

async function startBackend(t) {
  const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), "agy-db-srv-"));
  const dbPath = path.join(dataDir, "test.db");
  const db = new DatabaseSync(dbPath);
  db.exec("CREATE TABLE items(id INTEGER PRIMARY KEY, title TEXT); INSERT INTO items(title) VALUES('hello'),('world');");
  db.close();

  // 使用临时副本目录以免覆盖工作区 sidecars/db-panel/port.json
  const runtimeDir = fs.mkdtempSync(path.join(os.tmpdir(), "agy-db-runtime-"));
  fs.cpSync(path.resolve("sidecars/db-panel"), path.join(runtimeDir, "db-panel"), {
    recursive: true,
    filter: (src) => !src.endsWith("port.json"),
  });
  // 让驱动依赖可找到工作区 node_modules
  fs.symlinkSync(path.resolve("node_modules"), path.join(runtimeDir, "node_modules"), "junction");

  const portFile = path.join(runtimeDir, "db-panel", "port.json");
  const proc = spawn(process.execPath, [path.join(runtimeDir, "db-panel", "server.mjs")], {
    env: {
      ...process.env,
      AGY_DB_PORT: "0",
      AGY_DB_DATA_DIR: dataDir,
    },
    stdio: ["ignore", "pipe", "pipe"],
  });

  t.after(async () => {
    if (proc.exitCode === null) proc.kill("SIGTERM");
    await new Promise((r) => proc.once("exit", r));
    fs.rmSync(dataDir, { recursive: true, force: true });
    fs.rmSync(runtimeDir, { recursive: true, force: true });
  });

  const info = await new Promise((resolve, reject) => {
    const deadline = setTimeout(() => reject(new Error("server startup timeout")), 6000);
    const poll = setInterval(() => {
      if (fs.existsSync(portFile)) {
        try {
          const parsed = JSON.parse(fs.readFileSync(portFile, "utf8"));
          if (parsed.port && parsed.token) {
            clearInterval(poll);
            clearTimeout(deadline);
            resolve(parsed);
          }
        } catch {}
      }
    }, 50);
  });

  const api = async (method, p, body, token = info.token) => {
    const res = await fetch(`http://127.0.0.1:${info.port}${p}`, {
      method,
      headers: {
        "Content-Type": "application/json",
        ...(token ? { "X-Agy-Db-Token": token } : {}),
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
    return { status: res.status, data: await res.json() };
  };

  return { dataDir, dbPath, info, api };
}

test("server.mjs enforces token auth, encrypts stored secrets, and serves SQLite preview/query/history", async (t) => {
  const { dataDir, dbPath, api } = await startBackend(t);

  const st = await api("GET", "/api/status", undefined, "");
  assert.equal(st.status, 200);
  assert.equal(st.data.ok, true);

  const unauth = await api("GET", "/api/connections", undefined, "");
  assert.equal(unauth.status, 401);

  // 保存含伪凭据 URI/密码的连接验证加密存储与响应脱敏
  const created = await api("POST", "/api/connections", {
    name: "my-sqlite",
    type: "sqlite",
    filePath: dbPath,
    password: "secret-password",
    readOnly: true,
  });
  assert.equal(created.status, 200);
  assert.equal(created.data.connection.hasPassword, true);
  assert.equal("password" in created.data.connection, false);

  const rawStored = fs.readFileSync(path.join(dataDir, "connections.json"), "utf8");
  assert.doesNotMatch(rawStored, /secret-password/);
  assert.match(rawStored, /aes:/);

  const connId = created.data.connection.id;
  const tablesRes = await api("POST", "/api/db/tables", { connection: connId });
  assert.equal(tablesRes.data.tables[0].name, "items");

  const prevRes = await api("POST", "/api/db/preview", { connection: connId, table: "items" });
  assert.equal(prevRes.data.total, 2);
  assert.equal(prevRes.data.rows[1].title, "world");

  const qRes = await api("POST", "/api/db/query", { connection: connId, query: "SELECT COUNT(*) AS c FROM items" });
  assert.equal(qRes.data.ok, true);
  assert.equal(qRes.data.rows[0].c, 2);

  const histRes = await api("GET", "/api/history");
  assert.equal(histRes.data.history.length, 1);
  assert.equal(histRes.data.history[0].ok, true);

  const scanRes = await api("POST", "/api/connections/scan-sqlite", { dir: dataDir });
  assert.equal(scanRes.data.files.length, 1);
  assert.equal(scanRes.data.files[0].filePath, dbPath);

  // 只读模式下拦截 truncate/drop
  const roTrunc = await api("POST", "/api/db/truncate-table", { connection: connId, table: "items", confirmName: "items" });
  assert.equal(roTrunc.status, 403);
  const roDropDb = await api("POST", "/api/db/drop-database", { connection: connId, database: "main", confirmName: "main" });
  assert.equal(roDropDb.status, 403);

  // 关闭只读后，验证 confirmName 校验与受控清空/删表
  await api("PUT", "/api/connections", { id: connId, name: "my-sqlite", type: "sqlite", filePath: dbPath, readOnly: false });
  const badConfirm = await api("POST", "/api/db/truncate-table", { connection: connId, table: "items", confirmName: "wrong" });
  assert.equal(badConfirm.status, 400);
  const okTrunc = await api("POST", "/api/db/truncate-table", { connection: connId, table: "items", confirmName: "items" });
  assert.equal(okTrunc.status, 200);
  assert.equal(okTrunc.data.deletedRows, 2);
  const okDrop = await api("POST", "/api/db/drop-table", { connection: connId, table: "items", confirmName: "items" });
  assert.equal(okDrop.status, 200);
});
