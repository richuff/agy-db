import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import * as sqliteDriver from "../sidecars/db-panel/drivers/sqlite.mjs";

function makeTempSqlite(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "agy-db-sqlite-"));
  const dbPath = path.join(dir, "sample.db");
  const db = new DatabaseSync(dbPath);
  db.exec(`
    CREATE TABLE users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT UNIQUE,
      age INTEGER,
      payload BLOB
    );
    CREATE INDEX idx_users_age ON users(age);
    CREATE TABLE orders (
      id INTEGER PRIMARY KEY,
      user_id INTEGER REFERENCES users(id),
      amount REAL NOT NULL
    );
    CREATE VIEW active_users AS SELECT id, name, email FROM users WHERE age >= 18;
    INSERT INTO users (name, email, age, payload) VALUES
      ('Alice', 'alice@example.com', 28, X'deadbeef'),
      ('Bob', 'bob@example.com', 17, NULL),
      ('Charlie', 'charlie@example.com', 34, X'010203');
    INSERT INTO orders (id, user_id, amount) VALUES (101, 1, 99.5), (102, 3, 250.0);
  `);
  db.close();
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  return dbPath;
}

test("SQLite driver testConnection, listDatabases, listTables, describeTable, previewData, and query", async (t) => {
  const filePath = makeTempSqlite(t);
  const conn = { id: "c1", name: "local", type: "sqlite", filePath, readOnly: true };

  const ping = await sqliteDriver.testConnection(conn);
  assert.equal(ping.ok, true);
  assert.match(ping.version, /SQLite/);

  const dbs = await sqliteDriver.listDatabases(conn);
  assert.equal(dbs[0].name, "main");

  const tables = await sqliteDriver.listTables(conn, {});
  assert.deepEqual(tables.map((x) => x.name), ["orders", "users", "active_users"]);
  assert.equal(tables.find((x) => x.name === "users").rows, 3);

  const meta = await sqliteDriver.describeTable(conn, { table: "users" });
  assert.equal(meta.columns.length, 5);
  assert.equal(meta.columns[0].pk, true);
  assert.ok(meta.indexes.some((idx) => idx.name === "idx_users_age"));

  const page1 = await sqliteDriver.previewData(conn, {
    table: "users",
    page: 1,
    pageSize: 2,
    sortBy: "age",
    sortDir: "desc",
  });
  assert.equal(page1.total, 3);
  assert.equal(page1.rows.length, 2);
  assert.equal(page1.rows[0].name, "Charlie");
  assert.match(String(page1.rows[0].payload), /^<Binary 3 bytes:/);

  const filtered = await sqliteDriver.previewData(conn, {
    table: "users",
    search: "alice",
  });
  assert.equal(filtered.total, 1);
  assert.equal(filtered.rows[0].name, "Alice");

  // 只读拦截写操作
  const blocked = await sqliteDriver.executeQuery(conn, {
    query: "INSERT INTO users (name, email, age) VALUES ('Mallory', 'm@e.com', 20)",
  });
  assert.equal(blocked.ok, false);

  // 可写连接受控执行
  const writableConn = { ...conn, readOnly: false };
  const confirmReq = await sqliteDriver.executeQuery(writableConn, {
    query: "INSERT INTO users (name, email, age) VALUES ('Dave', 'd@e.com', 40)",
    allowWrite: false,
  });
  assert.equal(confirmReq.needsConfirmation, true);

  const inserted = await sqliteDriver.executeQuery(writableConn, {
    query: "INSERT INTO users (name, email, age) VALUES ('Dave', 'd@e.com', 40)",
    allowWrite: true,
  });
  assert.equal(inserted.ok, true);
  assert.equal(inserted.rows[0].changes, 1);
});

test("SQLite driver rejects nonexistent file path instead of creating empty file", async (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "agy-db-missing-"));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const missing = path.join(dir, "nope.db");
  await assert.rejects(
    sqliteDriver.testConnection({ id: "x", name: "x", type: "sqlite", filePath: missing, readOnly: true }),
    /不存在/,
  );
  assert.equal(fs.existsSync(missing), false);
});
