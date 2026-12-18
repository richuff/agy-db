/**
 * api.ts — agy-db 本地 HTTP API 客户端
 */

export type DbDriverType = "sqlite" | "mysql" | "postgres" | "mongodb" | "redis";

export interface SshTunnelConfig {
  enabled: boolean;
  agySshServer?: string;
  host?: string;
  port?: number;
  username?: string;
  privateKeyPath?: string;
  hasPassword?: boolean;
  hasPassphrase?: boolean;
}

export interface SshServerSummary {
  name: string;
  hostname: string;
  port: number;
  user: string;
  group: string;
  hasCredential: boolean;
  hasIdentityFile: boolean;
}

export interface DbConnection {
  id: string;
  name: string;
  type: DbDriverType;
  group?: string;
  host?: string;
  port?: number;
  user?: string;
  database?: string;
  filePath?: string;
  authSource?: string;
  uriMasked?: string;
  hasUri?: boolean;
  hasPassword?: boolean;
  ssl?: boolean;
  readOnly: boolean;
  maskSensitive?: boolean;
  sshTunnel?: SshTunnelConfig;
}

export interface DbDatabaseItem {
  name: string;
  file?: string;
  tablesCount?: number;
  sizeBytes?: number;
}

export interface DbTableItem {
  name: string;
  type: string;
  rows?: number | null;
  sizeBytes?: number | null;
  ttl?: number;
  engine?: string;
  comment?: string;
}

export interface DbColumnMeta {
  name: string;
  type: string;
  nullable?: boolean;
  defaultValue?: unknown;
  pk?: boolean;
  key?: string;
  extra?: string;
  comment?: string;
}

export interface DbIndexMeta {
  name: string;
  unique?: boolean;
  type?: string;
  definition?: string;
  columns?: string[];
}

export interface DbDescribeResult {
  ok: boolean;
  table: string;
  database?: string;
  kind: string;
  columns: DbColumnMeta[];
  indexes: DbIndexMeta[];
  ddl?: string;
  stats?: Record<string, unknown>;
}

export interface DbPreviewResult {
  ok: boolean;
  columns: Array<{ key: string; title: string; type?: string; pk?: boolean; sortable?: boolean }>;
  rows: Array<Record<string, unknown>>;
  total: number;
  page: number;
  pageSize: number;
  executionMs: number;
  queryPreview?: string;
  maskedColumns?: string[];
  maskSensitive?: boolean;
}

export interface DbQueryResult {
  ok: boolean;
  isReadOnly?: boolean;
  needsConfirmation?: boolean;
  riskLevel?: "medium" | "high";
  summary?: string;
  warning?: string;
  error?: string;
  columns?: Array<{ key: string; title: string; type?: string }>;
  rows?: Array<Record<string, unknown>>;
  rowCount?: number;
  truncated?: boolean;
  executionMs?: number;
  maskedColumns?: string[];
  maskSensitive?: boolean;
}

export interface DbExplainResult {
  ok: boolean;
  dialect?: string;
  executionMs?: number;
  warnings?: string[];
  columns?: Array<{ key: string; title: string; type?: string }>;
  rows?: Array<Record<string, unknown>>;
  rawPlan?: unknown;
  error?: string;
}

export interface DbExportResult {
  ok: boolean;
  format: string;
  rowCount: number;
  truncated: boolean;
  filename: string;
  content: string;
}

export interface DbDumpDdlResult {
  ok: boolean;
  database: string;
  tableCount: number;
  ddl: string;
}

export interface DbSchemaDiffResult {
  ok: boolean;
  source: { connection: string; database: string };
  target: { connection: string; database: string };
  summary: {
    sourceTables: number;
    targetTables: number;
    onlyInSource: number;
    onlyInTarget: number;
    modified: number;
    identical: number;
  };
  onlyInSource: Array<{ table: string; kind: string; columns: number }>;
  onlyInTarget: Array<{ table: string; kind: string; columns: number }>;
  modified: Array<{
    table: string;
    addedColumns: Array<{ name: string; type: string }>;
    removedColumns: Array<{ name: string; type: string }>;
    changedColumns: Array<{
      name: string;
      fromType: string;
      toType: string;
      fromNullable: boolean;
      toNullable: boolean;
      fromPk: boolean;
      toPk: boolean;
    }>;
    addedIndexes: string[];
    removedIndexes: string[];
  }>;
}

export interface DbSchemaOverviewResult {
  ok: boolean;
  totalTables: number;
  shown: number;
  truncated: boolean;
  tables: Array<{
    name: string;
    type: string;
    rows?: number | null;
    columns?: string[];
    ttl?: number;
    error?: string;
  }>;
}

export interface DbHistoryItem {
  id: string;
  at: number;
  connection: string;
  type: DbDriverType;
  database?: string;
  query: string;
  rowCount?: number;
  executionMs?: number;
  readOnly?: boolean;
  source?: string;
  ok: boolean;
  error?: string;
}

export function getApiEndpoint(): { baseUrl: string; token: string } {
  const w = window as unknown as { __AGY_DB_PORT__?: number; __AGY_DB_TOKEN__?: string };
  const port = Number(w.__AGY_DB_PORT__) || 18762;
  const token = String(w.__AGY_DB_TOKEN__ || "");
  return { baseUrl: `http://127.0.0.1:${port}`, token };
}

export async function apiRequest<T = Record<string, unknown>>(
  method: "GET" | "POST" | "PUT" | "DELETE",
  pathname: string,
  body?: unknown,
): Promise<T> {
  const { baseUrl, token } = getApiEndpoint();
  const res = await fetch(`${baseUrl}${pathname}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { "X-Agy-Db-Token": token } : {}),
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({ ok: false, error: `HTTP ${res.status}` }));
  if (!res.ok && !data.needsConfirmation) {
    throw new Error(data.error || `请求失败 (${res.status})`);
  }
  return data as T;
}
