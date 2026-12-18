/**
 * tunnel.mjs — SSH 隧道管理器（基于 ssh2，支持直接复用 ~/.agy-ssh 服务器与加密凭据，也支持自定义 SSH 跳板机）
 */
import net from "node:net";
import { createDecipheriv, createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { homedir, hostname as osHostname } from "node:os";
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
let ssh2 = null;
try {
  ssh2 = require("ssh2");
} catch (err) {
  console.error("[agy-db] ssh2 未加载，SSH 隧道不可用:", err.message);
}

const AGY_SSH_DIR = path.join(homedir(), ".agy-ssh");
const AGY_SSH_SERVERS = path.join(AGY_SSH_DIR, "servers.json");
const AGY_SSH_CREDS = path.join(AGY_SSH_DIR, "credentials.json");

const AGY_SSH_KEY = createHash("sha256")
  .update([
    process.env.USERNAME || process.env.USER || "user",
    process.env.COMPUTERNAME || osHostname(),
    "agy-ssh-v2",
  ].join("|"))
  .digest();

function decryptAgySshSecret(stored) {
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
      const d = createDecipheriv("aes-256-gcm", AGY_SSH_KEY, iv);
      d.setAuthTag(tag);
      return Buffer.concat([d.update(enc), d.final()]).toString("utf8");
    } catch {
      return "";
    }
  }
  if (kind === "b64" || kind === "plain") {
    return Buffer.from(val, "base64").toString("utf8");
  }
  return str;
}

function readJsonSafe(file, fallback) {
  try {
    if (!existsSync(file)) return fallback;
    const raw = readFileSync(file, "utf8").trim();
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function listAgySshServers() {
  const servers = readJsonSafe(AGY_SSH_SERVERS, []);
  if (!Array.isArray(servers)) return [];
  return servers.map((s) => ({
    name: s.name,
    hostname: s.hostname || s.name,
    port: Number(s.port) || 22,
    user: s.user || "",
    group: s.group || "默认",
    hasCredential: Boolean(s.credentialId),
    hasIdentityFile: Boolean(s.identityFile),
  }));
}

function expandHome(p) {
  const s = String(p || "").trim();
  if (!s) return "";
  if (s.startsWith("~/") || s.startsWith("~\\")) return path.join(homedir(), s.slice(2));
  return s;
}

function resolveDefaultPrivateKey() {
  const sshDir = path.join(homedir(), ".ssh");
  for (const name of ["id_ed25519", "id_rsa", "id_ecdsa"]) {
    const full = path.join(sshDir, name);
    if (existsSync(full)) {
      try { return readFileSync(full); } catch {}
    }
  }
  return null;
}

function resolveSshConnectOptions(tunnelCfg) {
  let host = String(tunnelCfg.host || "").trim();
  let port = Number(tunnelCfg.port) || 22;
  let username = String(tunnelCfg.username || "").trim();
  let password = String(tunnelCfg.password || "");
  let privateKey = null;
  let passphrase = String(tunnelCfg.passphrase || "");

  if (tunnelCfg.agySshServer) {
    const servers = readJsonSafe(AGY_SSH_SERVERS, []);
    const srv = Array.isArray(servers) ? servers.find((s) => s.name === tunnelCfg.agySshServer) : null;
    if (!srv) {
      throw new Error(`未在 ~/.agy-ssh/servers.json 中找到 SSH 服务器: ${tunnelCfg.agySshServer}`);
    }
    host = srv.hostname || srv.name;
    port = Number(srv.port) || 22;
    username = srv.user || username;

    if (srv.credentialId) {
      const creds = readJsonSafe(AGY_SSH_CREDS, []);
      const cred = Array.isArray(creds) ? creds.find((c) => c.id === srv.credentialId) : null;
      if (cred) {
        if (cred.username) username = cred.username;
        if (cred.password) password = decryptAgySshSecret(cred.password);
        if (cred.privateKey) privateKey = decryptAgySshSecret(cred.privateKey);
        if (cred.passphrase) passphrase = decryptAgySshSecret(cred.passphrase);
      }
    }
    if (!privateKey && srv.identityFile) {
      const keyPath = expandHome(srv.identityFile);
      if (keyPath && existsSync(keyPath)) {
        privateKey = readFileSync(keyPath);
      }
    }
  }

  if (!privateKey && tunnelCfg.privateKeyPath) {
    const kp = expandHome(tunnelCfg.privateKeyPath);
    if (!existsSync(kp)) throw new Error(`SSH 私钥文件不存在: ${kp}`);
    privateKey = readFileSync(kp);
  }
  if (!privateKey && !password) {
    privateKey = resolveDefaultPrivateKey();
  }

  if (!host) throw new Error("SSH 隧道缺少跳板机主机地址");
  if (!username) username = process.env.USERNAME || process.env.USER || "root";

  const opts = {
    host,
    port,
    username,
    readyTimeout: 12000,
    keepaliveInterval: 15000,
  };
  if (privateKey) {
    opts.privateKey = privateKey;
    if (passphrase) opts.passphrase = passphrase;
  }
  if (password) opts.password = password;
  return opts;
}

function extractTargetEndpoint(conn) {
  const defaultPorts = { mysql: 3306, postgres: 5432, mongodb: 27017, redis: 6379 };
  if (conn.uri) {
    try {
      const u = new URL(conn.uri);
      return {
        dstHost: u.hostname || "127.0.0.1",
        dstPort: Number(u.port) || defaultPorts[conn.type] || 3306,
      };
    } catch {}
  }
  return {
    dstHost: conn.host || "127.0.0.1",
    dstPort: Number(conn.port) || defaultPorts[conn.type] || 3306,
  };
}

function rewriteConnForTunnel(conn, localPort) {
  const next = { ...conn, host: "127.0.0.1", port: localPort };
  if (conn.uri) {
    try {
      const u = new URL(conn.uri);
      u.hostname = "127.0.0.1";
      u.port = String(localPort);
      if (conn.type === "mongodb" && !u.searchParams.has("directConnection")) {
        u.searchParams.set("directConnection", "true");
      }
      next.uri = u.toString();
    } catch {}
  }
  return next;
}

const tunnelCache = new Map();

function tunnelCacheKey(conn, dstHost, dstPort) {
  const t = conn.sshTunnel || {};
  return JSON.stringify({
    id: conn.id || conn.name,
    agySshServer: t.agySshServer || "",
    host: t.host || "",
    port: Number(t.port) || 22,
    username: t.username || "",
    privateKeyPath: t.privateKeyPath || "",
    hasPwd: Boolean(t.password),
    dstHost,
    dstPort,
  });
}

export async function resolveTunneledConnection(conn) {
  if (!conn || conn.type === "sqlite" || !conn.sshTunnel?.enabled) {
    return { conn, tunneled: false };
  }
  if (!ssh2) {
    throw new Error("ssh2 模块未安装，无法建立 SSH 隧道");
  }

  const { dstHost, dstPort } = extractTargetEndpoint(conn);
  const key = tunnelCacheKey(conn, dstHost, dstPort);
  const existing = tunnelCache.get(key);
  if (existing && existing.ready && !existing.closed) {
    return { conn: rewriteConnForTunnel(conn, existing.localPort), tunneled: true, localPort: existing.localPort };
  }
  if (existing) {
    await closeTunnelEntry(key, existing);
  }

  const sshOpts = resolveSshConnectOptions(conn.sshTunnel);
  const client = new ssh2.Client();
  const sockets = new Set();

  await new Promise((resolve, reject) => {
    let settled = false;
    const done = (err) => {
      if (settled) return;
      settled = true;
      if (err) reject(err);
      else resolve();
    };
    client.once("ready", () => done());
    client.once("error", (err) => done(new Error(`SSH 隧道连接失败 (${sshOpts.host}:${sshOpts.port}): ${err.message}`)));
    client.once("close", () => done(new Error("SSH 隧道连接在就绪前已关闭")));
    client.connect(sshOpts);
  });

  const localServer = net.createServer((sock) => {
    sockets.add(sock);
    sock.on("close", () => sockets.delete(sock));
    client.forwardOut(
      sock.remoteAddress || "127.0.0.1",
      sock.remotePort || 0,
      dstHost,
      dstPort,
      (err, stream) => {
        if (err) {
          sock.destroy();
          return;
        }
        sock.pipe(stream).pipe(sock);
        stream.on("error", () => sock.destroy());
        sock.on("error", () => stream.destroy());
      },
    );
  });

  await new Promise((resolve, reject) => {
    localServer.once("error", reject);
    localServer.listen(0, "127.0.0.1", resolve);
  });

  const addr = localServer.address();
  const localPort = typeof addr === "object" && addr ? addr.port : 0;
  const entry = {
    connId: conn.id || conn.name,
    client,
    localServer,
    sockets,
    localPort,
    ready: true,
    closed: false,
  };
  tunnelCache.set(key, entry);

  const cleanupOnDrop = () => {
    if (tunnelCache.get(key) === entry) {
      void closeTunnelEntry(key, entry);
    }
  };
  client.on("close", cleanupOnDrop);
  client.on("error", cleanupOnDrop);

  return {
    conn: rewriteConnForTunnel(conn, localPort),
    tunneled: true,
    localPort,
  };
}

async function closeTunnelEntry(key, entry) {
  if (entry.closed) return;
  entry.closed = true;
  entry.ready = false;
  if (tunnelCache.get(key) === entry) tunnelCache.delete(key);
  for (const s of entry.sockets) {
    try { s.destroy(); } catch {}
  }
  entry.sockets.clear();
  try { entry.localServer.close(); } catch {}
  try { entry.client.end(); } catch {}
}

export async function closeTunnels(connId) {
  for (const [key, entry] of [...tunnelCache.entries()]) {
    if (!connId || entry.connId === connId) {
      await closeTunnelEntry(key, entry);
    }
  }
}
