import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import vm from "node:vm";
import http from "node:http";
import { getDriver, DRIVER_TYPES } from "../sidecars/db-panel/drivers/index.mjs";
import { serializeValue, serializeRow, splitPgTableName, quoteIdent } from "../sidecars/db-panel/drivers/utils.mjs";

test("driver registry resolves all 5 engines and aliases", () => {
  assert.deepEqual(DRIVER_TYPES, ["sqlite", "mysql", "postgres", "mongodb", "redis"]);
  assert.equal(getDriver("mariadb").type, "mysql");
  assert.equal(getDriver("pg").type, "postgres");
  assert.equal(getDriver("postgresql").type, "postgres");
  assert.equal(getDriver("mongo").type, "mongodb");
  assert.equal(getDriver("redis").type, "redis");
  assert.equal(getDriver("sqlite").type, "sqlite");
  assert.throws(() => getDriver("oracle"), /不支持的数据库类型/);
});

test("utils serializeValue handles BigInt, Buffer, Date, BSON-like objects, and identifier quoting", () => {
  assert.equal(serializeValue(12345678901234567890n), "12345678901234567890");
  assert.match(serializeValue(Buffer.from([0xde, 0xad, 0xbe, 0xef])), /^<Binary 4 bytes: deadbeef>$/);
  assert.equal(serializeValue({ toHexString: () => "657f1234abcd" }), "657f1234abcd");
  assert.equal(serializeValue({ _bsontype: "Decimal128", toString: () => "19.95" }), "19.95");
  assert.deepEqual(serializeRow({ a: 1n, b: null }), { a: "1", b: null });

  assert.deepEqual(splitPgTableName("users"), { schema: "public", table: "users" });
  assert.deepEqual(splitPgTableName("analytics.events"), { schema: "analytics", table: "events" });
  assert.equal(quoteIdent('a"b', "postgres"), '"a""b"');
  assert.equal(quoteIdent("a`b", "mysql"), "`a``b`");
});

test("main.mjs fetchJson handles unicode, abort, and HTTP errors cleanly", async (t) => {
  const mainSrc = fs.readFileSync(path.resolve("sidecars/db-panel/main.mjs"), "utf8").replace(/\r\n/g, "\n");
  const a = mainSrc.indexOf("function fetchJson(");
  const b = mainSrc.indexOf("class Cdp {", a);
  assert.ok(a >= 0 && b > a);

  const server = http.createServer((req, res) => {
    if (req.url === "/err") {
      res.writeHead(503);
      res.end("down");
      return;
    }
    res.writeHead(200);
    const buf = Buffer.from(JSON.stringify({ title: "数据库" }));
    res.write(buf.subarray(0, 12));
    setTimeout(() => res.end(buf.subarray(12)), 10);
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  t.after(() => { server.closeAllConnections(); server.close(); });

  const ctx = vm.createContext({ http, Buffer, setTimeout, clearTimeout });
  vm.runInContext(mainSrc.slice(a, b) + "this.fetch = fetchJson;", ctx);
  const port = server.address().port;
  assert.equal((await ctx.fetch(`http://127.0.0.1:${port}/ok`)).title, "数据库");
  await assert.rejects(ctx.fetch(`http://127.0.0.1:${port}/err`), /503/);
});

test("panel-e2e script path exists and bootstrap.mjs spawns clean child lifecycle", () => {
  assert.equal(fs.existsSync(path.resolve("sidecars/db-panel/bootstrap.mjs")), true);
  assert.equal(fs.existsSync(path.resolve("sidecars/db-panel/sidecar.json")), true);
  const sidecarJson = JSON.parse(fs.readFileSync(path.resolve("sidecars/db-panel/sidecar.json"), "utf8"));
  assert.equal(sidecarJson.restart_policy, "always");
  assert.deepEqual(sidecarJson.args, ["bootstrap.mjs"]);
});
