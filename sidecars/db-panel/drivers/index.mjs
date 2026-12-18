/**
 * index.mjs — 多数据库统一驱动分发器
 */
import * as sqlite from "./sqlite.mjs";
import * as mysql from "./mysql.mjs";
import * as postgres from "./postgres.mjs";
import * as mongodb from "./mongodb.mjs";
import * as redis from "./redis.mjs";
import { closeTunnels } from "./tunnel.mjs";

export const DRIVERS = {
  sqlite,
  mysql,
  postgres,
  mongodb,
  redis,
};

export const DRIVER_TYPES = Object.keys(DRIVERS);

export function getDriver(type) {
  const key = String(type || "").toLowerCase().trim();
  const aliases = {
    mariadb: "mysql",
    pg: "postgres",
    postgresql: "postgres",
    mongo: "mongodb",
  };
  const resolved = aliases[key] || key;
  const drv = DRIVERS[resolved];
  if (!drv) {
    throw new Error(`不支持的数据库类型: ${type}（支持: sqlite, mysql, postgres, mongodb, redis）`);
  }
  return { type: resolved, driver: drv };
}

export async function closeAllConnections(connId) {
  await Promise.allSettled([
    mysql.closeConnections(connId),
    postgres.closeConnections(connId),
    mongodb.closeConnections(connId),
    redis.closeConnections(connId),
    closeTunnels(connId),
  ]);
}
