import test from "node:test";
import assert from "node:assert/strict";
import {
  stripSqlLiteralsAndComments,
  splitSqlStatements,
  validateSqlQuery,
  validateSafeWhereClause,
  parseAndValidateMongoQuery,
  tokenizeRedisCommand,
  validateRedisCommand,
} from "../sidecars/db-panel/drivers/safety.mjs";

test("stripSqlLiteralsAndComments handles quotes, comments, and PG dollar strings", () => {
  const s = `SELECT 'a; -- fake' /* block; */ FROM t WHERE body = $tag$DROP TABLE x;$tag$; -- trailing`;
  const stmts = splitSqlStatements(s);
  assert.equal(stmts.length, 1);
  assert.doesNotMatch(stmts[0], /DROP TABLE/);
});

test("validateSqlQuery allows safe read-only statements and blocks writes in readOnly mode", () => {
  assert.equal(validateSqlQuery("SELECT * FROM users LIMIT 10", { readOnly: true }).allowed, true);
  assert.equal(validateSqlQuery("WITH cte AS (SELECT 1) SELECT * FROM cte", { readOnly: true }).allowed, true);
  assert.equal(validateSqlQuery("SHOW TABLES", { readOnly: true, dialect: "mysql" }).allowed, true);
  assert.equal(validateSqlQuery("PRAGMA table_info('users')", { readOnly: true, dialect: "sqlite" }).allowed, true);

  assert.equal(validateSqlQuery("PRAGMA journal_mode = WAL", { readOnly: true, dialect: "sqlite" }).allowed, false);
  assert.equal(validateSqlQuery("WITH x AS (DELETE FROM users RETURNING *) SELECT * FROM x", { readOnly: true }).allowed, false);
  assert.equal(validateSqlQuery("EXPLAIN ANALYZE DELETE FROM users", { readOnly: true }).allowed, false);
  assert.equal(validateSqlQuery("SELECT 1; DROP TABLE users;", { readOnly: false, allowWrite: true }).allowed, false);
  assert.equal(validateSqlQuery("DROP DATABASE prod", { readOnly: false, allowWrite: true }).allowed, false);
  assert.equal(validateSqlQuery("SELECT * FROM users INTO OUTFILE '/tmp/a'", { readOnly: false, allowWrite: true }).allowed, false);
});

test("validateSqlQuery requires confirmation for controlled writes when writable", () => {
  const res = validateSqlQuery("DELETE FROM logs", { readOnly: false, allowWrite: false });
  assert.equal(res.allowed, false);
  assert.equal(res.needsConfirmation, true);
  assert.equal(res.riskLevel, "high");

  const allowed = validateSqlQuery("DELETE FROM logs WHERE id = 5", { readOnly: false, allowWrite: true });
  assert.equal(allowed.allowed, true);
  assert.equal(allowed.isReadOnly, false);
});

test("validateSafeWhereClause rejects comments, semicolons, and mutations", () => {
  assert.equal(validateSafeWhereClause("id > 10 AND name = 'a;b'"), "id > 10 AND name = 'a;b'");
  assert.throws(() => validateSafeWhereClause("1=1; DROP TABLE t"), /分号/);
  assert.throws(() => validateSafeWhereClause("1=1 UNION SELECT * FROM secrets"), /不允许/);
});

test("MongoDB safety blocks $where/$function/$out in readOnly and confirms writes", () => {
  assert.equal(parseAndValidateMongoQuery('{"collection":"u","op":"find","filter":{"age":{"$gt":18}}}').allowed, true);
  assert.equal(parseAndValidateMongoQuery('{"collection":"u","op":"find","filter":{"$where":"sleep(100)"}}').allowed, false);
  assert.equal(parseAndValidateMongoQuery('{"collection":"u","op":"aggregate","pipeline":[{"$out":"x"}]}', { readOnly: true }).allowed, false);
  assert.equal(parseAndValidateMongoQuery('{"collection":"u","op":"drop"}', { readOnly: false, allowWrite: true }).allowed, false);

  const w = parseAndValidateMongoQuery('{"collection":"u","op":"deleteOne","filter":{"_id":1}}', { readOnly: false, allowWrite: false });
  assert.equal(w.needsConfirmation, true);
  assert.equal(w.riskLevel, "high");
});

test("Redis safety allows read commands, blocks dangerous commands, and confirms controlled writes", () => {
  assert.deepEqual(tokenizeRedisCommand('HGET "user:1" \'display name\''), ["HGET", "user:1", "display name"]);
  assert.equal(validateRedisCommand("SCAN 0 MATCH user:* COUNT 50", { readOnly: true }).allowed, true);
  assert.equal(validateRedisCommand("CONFIG GET databases", { readOnly: true }).allowed, true);
  assert.equal(validateRedisCommand("CONFIG SET dir /tmp", { readOnly: false, allowWrite: true }).allowed, false);
  assert.equal(validateRedisCommand("FLUSHALL", { readOnly: false, allowWrite: true }).allowed, false);
  assert.equal(validateRedisCommand("SET foo bar", { readOnly: true }).allowed, false);

  const w = validateRedisCommand("DEL session:1", { readOnly: false, allowWrite: false });
  assert.equal(w.needsConfirmation, true);
  assert.equal(w.riskLevel, "high");
});
