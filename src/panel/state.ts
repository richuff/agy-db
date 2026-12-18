/**
 * state.ts — 面板状态管理与持久化偏好
 */
import type {
  DbConnection,
  DbDatabaseItem,
  DbDescribeResult,
  DbHistoryItem,
  DbPreviewResult,
  DbQueryResult,
  DbTableItem,
} from "./api";

export type WorkspaceTab = "data" | "schema" | "query" | "history";

export interface PanelState {
  isOpen: boolean;
  sidebarCollapsed: boolean;
  connections: DbConnection[];
  activeConnId: string;
  databases: DbDatabaseItem[];
  activeDatabase: string;
  tables: DbTableItem[];
  tableSearch: string;
  tableListScrollTop: number;
  activeTable: string;
  activeTab: WorkspaceTab;
  // 数据浏览状态
  page: number;
  pageSize: number;
  sortBy: string;
  sortDir: "" | "asc" | "desc";
  dataSearch: string;
  dataWhere: string;
  preview: DbPreviewResult | null;
  previewLoading: boolean;
  previewError: string;
  // 表结构状态
  schemaInfo: DbDescribeResult | null;
  schemaLoading: boolean;
  schemaError: string;
  // 查询控制台状态
  queryText: string;
  queryLoading: boolean;
  queryResult: DbQueryResult | null;
  queryError: string;
  queryViewMode: "table" | "json";
  // 历史记录
  history: DbHistoryItem[];
  // 连接健康
  serviceStatus: string;
}

export function loadSavedPref<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(`agy_db:${key}`);
    if (raw === null) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function savePref(key: string, val: unknown): void {
  try {
    localStorage.setItem(`agy_db:${key}`, JSON.stringify(val));
  } catch {}
}

export function createInitialState(): PanelState {
  return {
    isOpen: false,
    sidebarCollapsed: loadSavedPref("sidebarCollapsed", false),
    connections: [],
    activeConnId: loadSavedPref("activeConnId", ""),
    databases: [],
    activeDatabase: "",
    tables: [],
    tableSearch: "",
    tableListScrollTop: 0,
    activeTable: "",
    activeTab: loadSavedPref("activeTab", "data"),
    page: 1,
    pageSize: loadSavedPref("pageSize", 50),
    sortBy: "",
    sortDir: "",
    dataSearch: "",
    dataWhere: "",
    preview: null,
    previewLoading: false,
    previewError: "",
    schemaInfo: null,
    schemaLoading: false,
    schemaError: "",
    queryText: "",
    queryLoading: false,
    queryResult: null,
    queryError: "",
    queryViewMode: "table",
    history: [],
    serviceStatus: "",
  };
}
