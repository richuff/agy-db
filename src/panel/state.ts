/**
 * state.ts — 面板状态管理与持久化偏好
 */
import type {
  DbConnection,
  DbDatabaseItem,
  DbDescribeResult,
  DbExplainResult,
  DbHistoryItem,
  DbPreviewResult,
  DbQueryResult,
  DbTableItem,
} from "./api";

export type WorkspaceTab = "data" | "schema" | "query" | "history";

export interface QueryTabItem {
  id: string;
  title: string;
  query: string;
  loading: boolean;
  result: DbQueryResult | null;
  explainResult: DbExplainResult | null;
  error: string;
  viewMode: "table" | "json";
}

let queryTabSeq = 1;
export function createQueryTab(title?: string, query = ""): QueryTabItem {
  const id = `qtab-${Date.now()}-${queryTabSeq++}`;
  return {
    id,
    title: title || `查询 ${queryTabSeq - 1}`,
    query,
    loading: false,
    result: null,
    explainResult: null,
    error: "",
    viewMode: "table",
  };
}

export function getActiveQueryTab(state: PanelState): QueryTabItem {
  let found = state.queryTabs.find((t) => t.id === state.activeQueryTabId);
  if (!found) {
    if (state.queryTabs.length === 0) {
      found = createQueryTab("查询 1", state.queryText || "");
      state.queryTabs.push(found);
    } else {
      found = state.queryTabs[0];
    }
    state.activeQueryTabId = found.id;
  }
  return found;
}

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
  // 表格增强与脱敏控制
  maskOverride: boolean | null;
  stickyFirstCol: boolean;
  hiddenColsByTable: Record<string, string[]>;
  colWidthsByTable: Record<string, Record<string, number>>;
  selectedRowIndices: Set<number>;
  // 表结构状态
  schemaInfo: DbDescribeResult | null;
  schemaLoading: boolean;
  schemaError: string;
  // 表/列自动补全缓存（key: `${connId}:${database}` -> tableName -> colNames）
  schemaColumnsCache: Record<string, Record<string, string[]>>;
  // 查询控制台状态（多标签）
  queryTabs: QueryTabItem[];
  activeQueryTabId: string;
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
  const firstTab = createQueryTab("查询 1", "");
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
    maskOverride: null,
    stickyFirstCol: loadSavedPref("stickyFirstCol", false),
    hiddenColsByTable: loadSavedPref<Record<string, string[]>>("hiddenColsByTable", {}),
    colWidthsByTable: loadSavedPref<Record<string, Record<string, number>>>("colWidthsByTable", {}),
    selectedRowIndices: new Set<number>(),
    schemaInfo: null,
    schemaLoading: false,
    schemaError: "",
    schemaColumnsCache: {},
    queryTabs: [firstTab],
    activeQueryTabId: firstTab.id,
    queryText: "",
    queryLoading: false,
    queryResult: null,
    queryError: "",
    queryViewMode: "table",
    history: [],
    serviceStatus: "",
  };
}
