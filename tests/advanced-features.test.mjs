import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawn } from "node:child_process";
import { DatabaseSync } from "node:sqlite";

import { applyRowMasking, classifySensitiveColumn, maskSingleValue } from "../sidecars/db-panel/drivers/masking.mjs";
import { computeSchemaDiff } from "../sidecars/db-panel/drivers/schemaDiff.mjs";
import { closeTunnels, listAgySshServers, resolveTunneledConnection } from "../sidecars/db-panel/drivers/tunnel.mjs";
import * as mongoDrv from "../sidecars/db-panel/drivers/mongodb.mjs";

function waitForPortFile(portFile, timeoutMs = 6000) {
  return new Promise((resolve, reject) => {
    const deadline = Date.now() + timeoutMs;
    const timer = setInterval(() => {
      if (fs.existsSync(portFile)) {
        try {
          const info = JSON.parse(fs.readFileSync(portFile, "utf8"));
          if (info.port && info.token) {
            clearInterval(timer);
            resolve(info);
            return;
          }
        } catch {}
      }
      if (Date.now() > deadline) {
        clearInterval(timer);
        reject(new Error("等待 server.mjs 生成 port.json 超时"));
      }
    }, 40);
  });
}

function createMcpClient(proc) {
  let buf = "";
  const pending = new Map();
  proc.stdout.on("data", (chunk) => {
    buf += chunk.toString("utf8");
    while (true) {
      const nl = buf.indexOf("\n");
      if (nl < 0) break;
      const line = buf.slice(0, nl).trim();
      buf = buf.slice(nl + 1);
      if (!line) continue;
      const msg = JSON.parse(line);
      const resolve = pending.get(msg.id);
      if (resolve) {
        pending.delete(msg.id);
        resolve(msg);
      }
    }
  });
  let seq = 1;
  return (method, params = {}) => {
    const id = seq++;
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error(`MCP timeout: ${method}`)), 8000);
      pending.set(id, (msg) => {
        clearTimeout(timer);
        resolve(msg);
      });
      proc.stdin.write(JSON.stringify({ jsonrpc: "2.0", id, method, params }) + "\n");
    });
  };
}

test("masking.mjs classifies sensitive columns and masks flat & nested values cleanly", () => {
  assert.equal(classifySensitiveColumn("password"), "secret");
  assert.equal(classifySensitiveColumn("user_passwd_hash"), "secret");
  assert.equal(classifySensitiveColumn("api_key"), "secret");
  assert.equal(classifySensitiveColumn("access_token"), "secret");
  assert.equal(classifySensitiveColumn("phone_number"), "pii");
  assert.equal(classifySensitiveColumn("mobile"), "pii");
  assert.equal(classifySensitiveColumn("id_card"), "pii");
  assert.equal(classifySensitiveColumn("bank_card"), "pii");
  assert.equal(classifySensitiveColumn("username"), null);
  assert.equal(classifySensitiveColumn("id"), null);

  assert.equal(maskSingleValue("13800138000", "pii"), "138••••00");
  assert.equal(maskSingleValue("super-secret-value", "secret"), "••••••••");
  assert.equal(maskSingleValue(null, "secret"), null);

  const sampleRows = [
    {
      id: 1,
      username: "alice",
      password_hash: "bcrypt$123456",
      phone: "13812345678",
      profile: { api_token: "tok_999999", nick: "ali" },
    },
  ];
  const masked = applyRowMasking(sampleRows, { enabled: true });
  assert.deepEqual(masked.maskedColumns.sort(), ["api_token", "password_hash", "phone"]);
  assert.equal(masked.rows[0].username, "alice");
  assert.equal(masked.rows[0].password_hash, "••••••••");
  assert.equal(masked.rows[0].phone, "138••••78");
  assert.equal(masked.rows[0].profile.api_token, "••••••••");
  assert.equal(masked.rows[0].profile.nick, "ali");

  const raw = applyRowMasking(sampleRows, { enabled: false });
  assert.equal(raw.maskedColumns.length, 0);
  assert.equal(raw.rows[0].password_hash, "bcrypt$123456");
});

test("schemaDiff.mjs detects added/removed tables, changed columns, and index diffs", () => {
  const src = [
    {
      table: "users",
      kind: "table",
      columns: [
        { name: "id", type: "INTEGER", nullable: false, pk: true },
        { name: "name", type: "TEXT", nullable: false, pk: false },
        { name: "legacy", type: "TEXT", nullable: true, pk: false },
      ],
      indexes: [{ name: "idx_old" }],
    },
    {
      table: "only_src",
      kind: "table",
      columns: [{ name: "id", type: "INTEGER", pk: true }],
      indexes: [],
    },
    {
      table: "same_tbl",
      kind: "table",
      columns: [{ name: "id", type: "INTEGER", pk: true }],
      indexes: [],
    },
  ];
  const tgt = [
    {
      table: "users",
      kind: "table",
      columns: [
        { name: "id", type: "INTEGER", nullable: false, pk: true },
        { name: "name", type: "VARCHAR(128)", nullable: true, pk: false },
        { name: "email", type: "TEXT", nullable: true, pk: false },
      ],
      indexes: [{ name: "idx_email" }],
    },
    {
      table: "only_tgt",
      kind: "table",
      columns: [{ name: "id", type: "INTEGER", pk: true }],
      indexes: [],
    },
    {
      table: "same_tbl",
      kind: "table",
      columns: [{ name: "id", type: "INTEGER", pk: true }],
      indexes: [],
    },
  ];

  const diff = computeSchemaDiff(src, tgt);
  assert.equal(diff.summary.onlyInSource, 1);
  assert.equal(diff.summary.onlyInTarget, 1);
  assert.equal(diff.summary.modified, 1);
  assert.equal(diff.summary.identical, 1);
  assert.equal(diff.onlyInSource[0].table, "only_src");
  assert.equal(diff.onlyInTarget[0].table, "only_tgt");
  assert.equal(diff.modified[0].table, "users");
  assert.equal(diff.modified[0].addedColumns[0].name, "email");
  assert.equal(diff.modified[0].removedColumns[0].name, "legacy");
  assert.equal(diff.modified[0].changedColumns[0].name, "name");
  assert.deepEqual(diff.modified[0].addedIndexes, ["idx_email"]);
  assert.deepEqual(diff.modified[0].removedIndexes, ["idx_old"]);
});

test("tunnel.mjs safely reads agy-ssh servers and passes through non-tunneled connections", async () => {
  const servers = listAgySshServers();
  assert.equal(Array.isArray(servers), true);
  for (const s of servers) {
    assert.ok(s.name);
    assert.equal("password" in s, false);
  }
  const orig = { id: "c1", type: "mysql", host: "127.0.0.1", port: 3306, sshTunnel: { enabled: false } };
  const resolved = await resolveTunneledConnection(orig);
  assert.equal(resolved.tunneled, false);
  assert.equal(resolved.conn.host, "127.0.0.1");
  await closeTunnels("nonexistent-id");
});

test("mongodb.mjs validates CRUD / explain / system-db drop guards cleanly", async () => {
  const dummyConn = { id: "m1", type: "mongodb", host: "127.0.0.1", port: 27017, database: "test", readOnly: false };
  await assert.rejects(() => mongoDrv.dropDatabase(dummyConn, { database: "admin" }), /禁止删除 MongoDB 系统库/);
  await assert.rejects(() => mongoDrv.updateRow(dummyConn, { table: "users", keyValues: {}, changes: { a: 1 } }), /必须包含 _id/);
  await assert.rejects(() => mongoDrv.deleteRows(dummyConn, { table: "users", rowsKeys: [] }), /请选择至少一条文档/);
  const badExplain = await mongoDrv.explainQuery(dummyConn, { query: "{not-json" });
  assert.equal(badExplain.ok, false);
});

test("HTTP API & MCP support Row CRUD, masking, EXPLAIN, full export, DDL dump, and Schema Diff", async () => {
  const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), "agy-db-adv-data-"));
  const runtimeDir = fs.mkdtempSync(path.join(os.tmpdir(), "agy-db-adv-run-"));
  const srcDbPath = path.join(dataDir, "src.db");
  const tgtDbPath = path.join(dataDir, "tgt.db");

  const sdb = new DatabaseSync(srcDbPath);
  sdb.exec(`
    CREATE TABLE accounts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT NOT NULL,
      password_hash TEXT,
      phone TEXT,
      score INTEGER
    );
    CREATE INDEX idx_accounts_user ON accounts(username);
    INSERT INTO accounts (username, password_hash, phone, score) VALUES
      ('alice', 'hash_alice_secret', '13800138000', 95),
      ('bob', 'hash_bob_secret', '13911112222', 80);
    CREATE TABLE legacy_logs (id INTEGER PRIMARY KEY, msg TEXT);
  `);
  sdb.close();

  const tdb = new DatabaseSync(tgtDbPath);
  tdb.exec(`
    CREATE TABLE accounts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT NOT NULL,
      password_hash TEXT,
      email TEXT,
      score REAL
    );
    CREATE TABLE audit_events (id INTEGER PRIMARY KEY, action TEXT);
  `);
  tdb.close();

  fs.cpSync(path.resolve("sidecars/db-panel"), path.join(runtimeDir, "db-panel"), {
    recursive: true,
    filter: (src) => !src.endsWith("port.json"),
  });
  fs.symlinkSync(path.resolve("node_modules"), path.join(runtimeDir, "node_modules"), "junction");

  const srv = spawn(process.execPath, [path.join(runtimeDir, "db-panel", "server.mjs")], {
    env: { ...process.env, AGY_DB_PORT: "0", AGY_DB_DATA_DIR: dataDir },
    stdio: ["ignore", "pipe", "pipe"],
  });

  let mcpProc = null;
  try {
    const portFile = path.join(runtimeDir, "db-panel", "port.json");
    const { port, token } = await waitForPortFile(portFile);
    const base = `http://127.0.0.1:${port}`;
    const api = async (method, p, body) => {
      const r = await fetch(`${base}${p}`, {
        method,
        headers: { "Content-Type": "application/json", "X-Agy-Db-Token": token },
        body: body !== undefined ? JSON.stringify(body) : undefined,
      });
      return { status: r.status, body: await r.json() };
    };

    // 1. SSH servers endpoint
    const sshRes = await api("GET", "/api/ssh-servers");
    assert.equal(sshRes.status, 200);
    assert.equal(Array.isArray(sshRes.body.servers), true);

    // 2. Add src (readOnly=true, maskSensitive=true) & tgt
    const addSrc = await api("POST", "/api/connections", {
      name: "src-sqlite",
      type: "sqlite",
      filePath: srcDbPath,
      readOnly: true,
      maskSensitive: true,
    });
    assert.equal(addSrc.status, 200);
    const srcId = addSrc.body.connection.id;

    const addTgt = await api("POST", "/api/connections", {
      name: "tgt-sqlite",
      type: "sqlite",
      filePath: tgtDbPath,
      readOnly: true,
    });
    assert.equal(addTgt.status, 200);

    // 3. Masking on preview
    const maskedPrev = await api("POST", "/api/db/preview", { connection: srcId, table: "accounts" });
    assert.equal(maskedPrev.status, 200);
    assert.equal(maskedPrev.body.maskSensitive, true);
    assert.ok(maskedPrev.body.maskedColumns.includes("password_hash"));
    assert.ok(maskedPrev.body.maskedColumns.includes("phone"));
    assert.equal(maskedPrev.body.rows[0].password_hash, "••••••••");
    assert.equal(maskedPrev.body.rows[0].phone, "138••••00");

    const rawPrev = await api("POST", "/api/db/preview", {
      connection: srcId,
      table: "accounts",
      maskSensitive: false,
    });
    assert.equal(rawPrev.body.rows[0].password_hash, "hash_alice_secret");
    assert.equal(rawPrev.body.rows[0].phone, "13800138000");

    // 4. Read-only blocks row CRUD
    const blockedInsert = await api("POST", "/api/db/row/insert", {
      connection: srcId,
      table: "accounts",
      row: { username: "charlie", score: 70 },
    });
    assert.equal(blockedInsert.status, 403);

    // 5. Switch to writable and test insert/update/delete
    await api("PUT", "/api/connections", {
      id: srcId,
      name: "src-sqlite",
      type: "sqlite",
      filePath: srcDbPath,
      readOnly: false,
      maskSensitive: true,
    });

    const ins = await api("POST", "/api/db/row/insert", {
      connection: srcId,
      table: "accounts",
      row: { username: "charlie", password_hash: "hash_c", phone: "13700009999", score: 70 },
    });
    assert.equal(ins.status, 200);
    assert.equal(ins.body.changes, 1);

    const upd = await api("POST", "/api/db/row/update", {
      connection: srcId,
      table: "accounts",
      keyValues: { id: Number(ins.body.lastInsertRowid) },
      changes: { score: 99 },
    });
    assert.equal(upd.status, 200);
    assert.equal(upd.body.changes, 1);

    const checkUpd = await api("POST", "/api/db/preview", {
      connection: srcId,
      table: "accounts",
      where: "username = 'charlie'",
    });
    assert.equal(checkUpd.body.rows[0].score, 99);

    const del = await api("POST", "/api/db/row/delete", {
      connection: srcId,
      table: "accounts",
      rowsKeys: [{ id: Number(ins.body.lastInsertRowid) }],
    });
    assert.equal(del.status, 200);
    assert.equal(del.body.deletedRows, 1);

    // 6. EXPLAIN full-table-scan detection
    const exp = await api("POST", "/api/db/explain", {
      connection: srcId,
      query: "SELECT * FROM accounts WHERE score > 50 ORDER BY score DESC",
    });
    assert.equal(exp.status, 200);
    assert.equal(exp.body.ok, true);
    assert.ok(exp.body.warnings.some((w) => /SCAN|TEMP B-TREE/i.test(w)));

    // 7. Full table export (CSV & JSON) with masking
    const expCsv = await api("POST", "/api/db/export", {
      connection: srcId,
      table: "accounts",
      format: "csv",
    });
    assert.equal(expCsv.status, 200);
    assert.equal(expCsv.body.rowCount, 2);
    assert.match(expCsv.body.content, /alice/);
    assert.doesNotMatch(expCsv.body.content, /hash_alice_secret/);

    // 8. Full DB DDL dump
    const ddlRes = await api("POST", "/api/db/dump-ddl", { connection: srcId });
    assert.equal(ddlRes.status, 200);
    assert.equal(ddlRes.body.tableCount, 2);
    assert.match(ddlRes.body.ddl, /CREATE TABLE accounts/);
    assert.match(ddlRes.body.ddl, /CREATE TABLE legacy_logs/);

    // 9. Cross-DB Schema Diff
    const diffRes = await api("POST", "/api/db/schema-diff", {
      sourceConnection: "src-sqlite",
      targetConnection: "tgt-sqlite",
    });
    assert.equal(diffRes.status, 200);
    assert.equal(diffRes.body.summary.onlyInSource, 1);
    assert.equal(diffRes.body.summary.onlyInTarget, 1);
    assert.equal(diffRes.body.summary.modified, 1);
    assert.equal(diffRes.body.modified[0].addedColumns[0].name, "email");
    assert.equal(diffRes.body.modified[0].removedColumns[0].name, "phone");
    assert.equal(diffRes.body.modified[0].changedColumns[0].name, "score");

    // 10. MCP tools verification (14 tools + new tools + masking default)
    mcpProc = spawn(process.execPath, [path.resolve("mcp-server.mjs")], {
      env: { ...process.env, AGY_DB_PORT_FILE: portFile },
      stdio: ["pipe", "pipe", "pipe"],
    });
    const sendMcp = createMcpClient(mcpProc);
    const init = await sendMcp("initialize", {});
    assert.ok(init.result.serverInfo);

    const listRes = await sendMcp("tools/list", {});
    const toolNames = listRes.result.tools.map((t) => t.name);
    assert.equal(toolNames.length, 15);
    assert.ok(toolNames.includes("db_explain"));
    assert.ok(toolNames.includes("db_dump_ddl"));
    assert.ok(toolNames.includes("db_schema_diff"));
    assert.ok(toolNames.includes("db_alter_table"));

    // 11. Alter table (add, modify type+rename with data preservation, drop) via HTTP & MCP
    const altAdd = await api("POST", "/api/db/alter-table", {
      connection: srcId,
      table: "accounts",
      action: "add",
      newName: "bio",
      type: "VARCHAR(120)",
      nullable: true,
    });
    assert.equal(altAdd.status, 200);
    assert.match(altAdd.body.sql, /ADD COLUMN "bio" VARCHAR\(120\)/);

    const altMod = await api("POST", "/api/db/alter-table", {
      connection: srcId,
      table: "accounts",
      action: "modify",
      column: "bio",
      newName: "bio_note",
      type: "TEXT",
      nullable: true,
      hasDefault: true,
      defaultValue: "n/a",
    });
    assert.equal(altMod.status, 200);

    const descAfterMod = await api("POST", "/api/db/describe", { connection: srcId, table: "accounts" });
    const modCol = descAfterMod.body.columns.find((c) => c.name === "bio_note");
    assert.ok(modCol);
    assert.equal(modCol.type, "TEXT");

    const prevAfterMod = await api("POST", "/api/db/preview", { connection: srcId, table: "accounts" });
    assert.equal(prevAfterMod.body.total, 2);
    assert.equal(prevAfterMod.body.rows[0].username, "alice");

    const badType = await api("POST", "/api/db/alter-table", {
      connection: srcId,
      table: "accounts",
      action: "add",
      newName: "evil",
      type: "TEXT; DROP TABLE accounts",
    });
    assert.equal(badType.status, 500);

    const mcpDropCol = await sendMcp("tools/call", {
      name: "db_alter_table",
      arguments: { connection: "src-sqlite", table: "accounts", action: "drop", column: "bio_note" },
    });
    const dropColObj = JSON.parse(mcpDropCol.result.content[0].text);
    assert.equal(dropColObj.ok, true);

    const mcpPrevMasked = await sendMcp("tools/call", {
      name: "db_preview_data",
      arguments: { connection: "src-sqlite", table: "accounts" },
    });
    const prevObj = JSON.parse(mcpPrevMasked.result.content[0].text);
    assert.ok(prevObj.maskedColumns.includes("password_hash"));
    assert.doesNotMatch(mcpPrevMasked.result.content[0].text, /hash_alice_secret/);

    const mcpExp = await sendMcp("tools/call", {
      name: "db_explain",
      arguments: { connection: "src-sqlite", query: "SELECT * FROM accounts WHERE score > 10" },
    });
    const expObj = JSON.parse(mcpExp.result.content[0].text);
    assert.ok(expObj.warnings.length >= 1);

    const mcpDiff = await sendMcp("tools/call", {
      name: "db_schema_diff",
      arguments: { sourceConnection: "src-sqlite", targetConnection: "tgt-sqlite" },
    });
    const diffObj = JSON.parse(mcpDiff.result.content[0].text);
    assert.equal(diffObj.summary.modified, 1);

    const mcpDdl = await sendMcp("tools/call", {
      name: "db_dump_ddl",
      arguments: { connection: "src-sqlite" },
    });
    const ddlObj = JSON.parse(mcpDdl.result.content[0].text);
    assert.match(ddlObj.ddl, /CREATE TABLE "?accounts"?/);
  } finally {
    if (mcpProc && mcpProc.exitCode === null) {
      mcpProc.kill("SIGTERM");
      await new Promise((r) => mcpProc.once("exit", r));
    }
    if (srv.exitCode === null) {
      srv.kill("SIGTERM");
      await new Promise((r) => srv.once("exit", r));
    }
    fs.rmSync(dataDir, { recursive: true, force: true });
    fs.rmSync(runtimeDir, { recursive: true, force: true });
  }
});
