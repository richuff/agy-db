/**
 * agy-db — Antigravity 多数据库查看器面板（Richuff UI Light-Glass + 侧边栏菜单挂载）
 */
import richuffCss from "richuff-ui/style.css";
import {
  createBadge,
  createButton,
  createCard,
  createDropdown,
  createEmpty,
  createIcon,
  createInput,
  createPopconfirm,
  createSelect,
  createSkeleton,
  createTabs,
  initTooltip,
  toast,
} from "richuff-ui/vanilla";
import panelCss from "./styles.css";
import {
  apiRequest,
  getApiEndpoint,
  type DbConnection,
  type DbDatabaseItem,
  type DbDescribeResult,
  type DbDriverType,
  type DbHistoryItem,
  type DbPreviewResult,
  type DbSchemaOverviewResult,
  type DbTableItem,
} from "./api";
import { createInitialState, getActiveQueryTab, savePref, type WorkspaceTab } from "./state";
import { copyText, DRIVER_META, getDriverBadgeVariant } from "./utils";
import { openConnectionModal } from "./views/connections";
import { openDangerConfirmModal } from "./views/dangerConfirm";
import { renderDataGridView } from "./views/dataGrid";
import { renderStructureView } from "./views/structure";
import { renderHistoryView, renderQueryConsoleView } from "./views/queryConsole";
import { openDdlDumpModal, openSchemaDiffModal } from "./views/schemaTools";

(() => {
  const PANEL_VERSION = "20261218-v9";
  const ROOT_ID = "__agy_db_root__";
  const ITEM_ID = "__agy_db_item__";
  const STYLE_ID = "__agy_db_style__";

  const { baseUrl, token } = getApiEndpoint();
  const existingRoot = document.getElementById(ROOT_ID);
  if (
    existingRoot &&
    existingRoot.dataset.version === PANEL_VERSION &&
    existingRoot.dataset.endpoint === baseUrl &&
    existingRoot.dataset.token === token
  ) {
    (window as unknown as Record<string, unknown>).__agy_db_ver = PANEL_VERSION;
    (window as unknown as Record<string, unknown>).__agy_db_inject_status__ = "already-injected";
    return "already-injected";
  }

  const w = window as unknown as Record<string, unknown>;
  if (typeof w.__agy_db_cleanup === "function") {
    try { (w.__agy_db_cleanup as () => void)(); } catch {}
  }

  const wasOpen = existingRoot?.classList.contains("is-open") || false;
  existingRoot?.remove();
  document.getElementById(ITEM_ID)?.remove();
  document.getElementById(STYLE_ID)?.remove();

  // 注入 Richuff UI 样式 + 工作区样式
  const styleEl = document.createElement("style");
  styleEl.id = STYLE_ID;
  styleEl.textContent = `${richuffCss}\n${panelCss}`;
  (document.head || document.documentElement).appendChild(styleEl);

  const state = createInitialState();
  state.isOpen = wasOpen;

  const root = document.createElement("div");
  root.id = ROOT_ID;
  root.dataset.version = PANEL_VERSION;
  root.dataset.endpoint = baseUrl;
  root.dataset.token = token;
  if (state.isOpen) root.classList.add("is-open");
  document.body.appendChild(root);

  const tooltipCtrl = initTooltip({ root });

  let panelDisposed = false;
  let dbGen = 0;
  let tableGen = 0;
  let previewGen = 0;
  let schemaGen = 0;

  function activeConn(): DbConnection | null {
    return state.connections.find((c) => c.id === state.activeConnId) || null;
  }

  function closePanel(): void {
    if (!state.isOpen) return;
    state.isOpen = false;
    root.classList.remove("is-open");
  }

  function openPanel(): void {
    if (panelDisposed) return;
    state.isOpen = true;
    root.classList.add("is-open");
    renderAll();
    void bootstrapData();
  }

  root.addEventListener("mousedown", (e) => {
    if (e.target === root) closePanel();
  });

  const onDocKeyDown = (e: KeyboardEvent) => {
    if (panelDisposed || !state.isOpen) return;
    if (e.key === "Escape") {
      // 如果已有 Richuff UI 模态框/抽屉/弹出框打开，让最上层门户先自行处理 Escape
      const hasOverlay = document.querySelector(
        ".rui-modal-backdrop, .rui-drawer-backdrop, .rui-select-popper, .rui-popconfirm-panel",
      );
      if (!hasOverlay) {
        closePanel();
      }
    }
  };
  document.addEventListener("keydown", onDocKeyDown);

  /* ---------------- 数据加载动作 ---------------- */
  async function loadConnections(preferredId?: string): Promise<void> {
    try {
      const res = await apiRequest<{ ok: boolean; connections: DbConnection[] }>("GET", "/api/connections");
      state.connections = res.connections || [];
      state.serviceStatus = "";
      if (preferredId && state.connections.some((c) => c.id === preferredId)) {
        state.activeConnId = preferredId;
      } else if (!state.connections.some((c) => c.id === state.activeConnId)) {
        state.activeConnId = state.connections[0]?.id || "";
      }
      savePref("activeConnId", state.activeConnId);
    } catch (err) {
      state.serviceStatus = (err as Error).message;
    }
  }

  async function loadDatabases(): Promise<void> {
    const conn = activeConn();
    const myGen = ++dbGen;
    state.databases = [];
    state.tables = [];
    state.tableListScrollTop = 0;
    state.activeTable = "";
    state.preview = null;
    state.schemaInfo = null;
    state.previewError = "";
    state.schemaError = "";
    if (!conn) {
      renderAll();
      return;
    }
    state.activeDatabase = conn.database || (conn.type === "redis" ? "0" : "");
    renderAll();

    try {
      const res = await apiRequest<{ ok: boolean; databases: DbDatabaseItem[] }>("POST", "/api/db/databases", {
        connection: conn.id,
      });
      if (myGen !== dbGen || state.activeConnId !== conn.id) return;
      state.databases = res.databases || [];
      if (conn.type !== "sqlite") {
        if (!state.activeDatabase || !state.databases.some((d) => d.name === state.activeDatabase)) {
          const preferred = state.databases.find((d) => !["information_schema", "performance_schema", "mysql", "sys"].includes(d.name));
          state.activeDatabase = preferred?.name || state.databases[0]?.name || "";
        }
      }
      await loadTables();
    } catch (err) {
      if (myGen !== dbGen) return;
      state.previewError = (err as Error).message;
      renderAll();
    }
  }

  async function loadTables(): Promise<void> {
    const conn = activeConn();
    const myGen = ++tableGen;
    if (!conn) return;
    try {
      const res = await apiRequest<{ ok: boolean; tables: DbTableItem[] }>("POST", "/api/db/tables", {
        connection: conn.id,
        database: state.activeDatabase || undefined,
        search: state.tableSearch,
      });
      if (myGen !== tableGen || state.activeConnId !== conn.id) return;
      state.tables = res.tables || [];
      if (conn.type === "redis") {
        if (!state.activeTable) state.activeTable = "*";
      } else if (!state.tables.some((t) => t.name === state.activeTable)) {
        state.activeTable = state.tables[0]?.name || "";
      }
      renderAll();
      if (state.activeTable) {
        if (state.activeTab === "data") void loadPreview();
        else if (state.activeTab === "schema") void loadSchema();
      }
    } catch (err) {
      if (myGen !== tableGen) return;
      state.previewError = (err as Error).message;
      renderAll();
    }
  }

  async function loadPreview(): Promise<void> {
    const conn = activeConn();
    if (!conn || !state.activeTable) {
      state.preview = null;
      renderMainContent();
      return;
    }
    const myGen = ++previewGen;
    const reqConnId = conn.id;
    const reqTable = state.activeTable;
    state.previewLoading = true;
    state.previewError = "";
    state.selectedRowIndices.clear();
    renderMainContent();

    const effectiveMaskOn = state.maskOverride !== null
      ? state.maskOverride
      : conn.maskSensitive !== false;

    try {
      const res = await apiRequest<DbPreviewResult>("POST", "/api/db/preview", {
        connection: reqConnId,
        database: state.activeDatabase || undefined,
        table: reqTable,
        page: state.page,
        pageSize: state.pageSize,
        sortBy: state.sortBy,
        sortDir: state.sortDir,
        search: state.dataSearch,
        where: state.dataWhere,
        maskSensitive: effectiveMaskOn,
      });
      if (myGen !== previewGen || state.activeConnId !== reqConnId || state.activeTable !== reqTable) return;
      state.preview = res;
      state.previewError = "";
    } catch (err) {
      if (myGen !== previewGen) return;
      state.previewError = (err as Error).message;
    } finally {
      if (myGen === previewGen) {
        state.previewLoading = false;
        renderMainContent();
      }
    }
  }

  async function loadSchema(): Promise<void> {
    const conn = activeConn();
    if (!conn || !state.activeTable || state.activeTable === "*") {
      state.schemaInfo = null;
      renderMainContent();
      return;
    }
    const myGen = ++schemaGen;
    const reqConnId = conn.id;
    const reqTable = state.activeTable;
    state.schemaLoading = true;
    state.schemaError = "";
    renderMainContent();

    try {
      const res = await apiRequest<DbDescribeResult>("POST", "/api/db/describe", {
        connection: reqConnId,
        database: state.activeDatabase || undefined,
        table: reqTable,
      });
      if (myGen !== schemaGen || state.activeConnId !== reqConnId || state.activeTable !== reqTable) return;
      state.schemaInfo = res;
      state.schemaError = "";
    } catch (err) {
      if (myGen !== schemaGen) return;
      state.schemaError = (err as Error).message;
      state.schemaInfo = null;
    } finally {
      if (myGen === schemaGen) {
        state.schemaLoading = false;
        renderMainContent();
      }
    }
  }

  async function ensureSchemaColumnsCache(): Promise<void> {
    const conn = activeConn();
    if (!conn || conn.type === "redis") return;
    const cacheKey = `${conn.id}:${state.activeDatabase || "default"}`;
    if (state.schemaColumnsCache[cacheKey]) return;
    state.schemaColumnsCache[cacheKey] = {};
    try {
      const res = await apiRequest<DbSchemaOverviewResult>("POST", "/api/db/schema-overview", {
        connection: conn.id,
        database: state.activeDatabase || undefined,
        limit: 60,
        includeCounts: false,
      });
      const map: Record<string, string[]> = {};
      for (const t of res.tables || []) {
        map[t.name] = (t.columns || []).map((c) => c.split("(")[0].trim()).filter(Boolean);
      }
      state.schemaColumnsCache[cacheKey] = map;
    } catch {}
  }

  async function refreshHistory(): Promise<void> {
    try {
      const res = await apiRequest<{ ok: boolean; history: DbHistoryItem[] }>("GET", "/api/history");
      state.history = res.history || [];
      if (state.activeTab === "history") renderMainContent();
    } catch {}
  }

  async function bootstrapData(): Promise<void> {
    await Promise.all([loadConnections(), refreshHistory()]);
    if (state.connections.length > 0 && state.databases.length === 0) {
      await loadDatabases();
    } else {
      renderAll();
    }
  }

  /* ---------------- 主视图渲染 ---------------- */
  let mainContentHost: HTMLDivElement | null = null;

  function renderMainContent(): void {
    if (!mainContentHost) return;
    const conn = activeConn();
    if (!conn) return;

    if (state.activeTab === "data") {
      renderDataGridView(mainContentHost, state, conn, {
        reloadPreview: () => void loadPreview(),
        reloadTables: () => void loadTables(),
        rerender: () => renderMainContent(),
        selectTable: (t) => {
          state.activeTable = t;
          state.page = 1;
          state.sortBy = "";
          state.sortDir = "";
          state.dataSearch = "";
          state.dataWhere = "";
          state.selectedRowIndices.clear();
          renderSidebar();
          void loadPreview();
        },
      });
    } else if (state.activeTab === "schema") {
      renderStructureView(mainContentHost, state, {
        activeConn: conn,
        onSchemaChanged: () => {
          const cacheKey = `${conn.id}:${state.activeDatabase || "default"}`;
          delete state.schemaColumnsCache[cacheKey];
          state.preview = null;
          void loadSchema();
        },
      });
    } else if (state.activeTab === "query") {
      void ensureSchemaColumnsCache();
      renderQueryConsoleView(mainContentHost, state, conn, {
        rerender: () => renderMainContent(),
        refreshHistory,
      });
    } else {
      renderHistoryView(mainContentHost, state, {
        loadIntoConsole: (q) => {
          const tab = getActiveQueryTab(state);
          tab.query = q;
          state.queryText = q;
          state.activeTab = "query";
          savePref("activeTab", "query");
          renderAll();
        },
        clearHistory: async () => {
          await apiRequest("DELETE", "/api/history");
          state.history = [];
          toast.success("已清空查询历史");
          renderMainContent();
        },
      });
    }
  }

  let sidebarHost: HTMLElement | null = null;
  let activeTableBadgeEl: HTMLElement | null = null;

  function syncSidebarActiveTable(): void {
    if (sidebarHost) {
      sidebarHost.querySelectorAll<HTMLElement>(".adb-table-item").forEach((el) => {
        el.classList.toggle("is-active", el.dataset.tableName === state.activeTable);
      });
    }
    if (activeTableBadgeEl) {
      const txt = activeTableBadgeEl.querySelector("span:last-child");
      if (txt) txt.textContent = state.activeTable === "*" ? "Keys 模式" : state.activeTable;
    }
  }

  function renderSidebar(): void {
    if (!sidebarHost) return;
    const prevList = sidebarHost.querySelector(".adb-table-list");
    if (prevList) state.tableListScrollTop = prevList.scrollTop;
    sidebarHost.innerHTML = "";
    const conn = activeConn();

    // 1. 连接选择器
    const connBlock = document.createElement("div");
    connBlock.className = "adb-side-block";
    const connLbl = document.createElement("div");
    connLbl.className = "adb-side-label";
    connLbl.innerHTML = `<span>当前连接</span><span>${state.connections.length} 个</span>`;
    connBlock.appendChild(connLbl);

    if (state.connections.length > 0) {
      const connSel = createSelect({
        fullWidth: true,
        value: state.activeConnId,
        options: state.connections.map((c) => ({
          value: c.id,
          label: `${c.name} (${DRIVER_META[c.type].shortLabel})`,
          group: c.group || "默认",
        })),
        onChange: (nextId) => {
          if (nextId === state.activeConnId) return;
          state.activeConnId = nextId;
          savePref("activeConnId", nextId);
          state.queryText = "";
          state.queryResult = null;
          state.queryError = "";
          state.page = 1;
          state.sortBy = "";
          state.sortDir = "";
          state.dataSearch = "";
          state.dataWhere = "";
          void loadDatabases();
        },
      });
      connBlock.appendChild(connSel.el);
    }
    sidebarHost.appendChild(connBlock);

    if (!conn) return;

    // 2. 数据库 / Schema / Redis DB 索引选择
    if (conn.type !== "sqlite" && state.databases.length > 0) {
      const dbBlock = document.createElement("div");
      dbBlock.className = "adb-side-block";
      const dbLbl = document.createElement("div");
      dbLbl.className = "adb-side-label";
      dbLbl.textContent = conn.type === "redis" ? "Redis DB 索引" : "数据库";
      const dbSel = createSelect({
        fullWidth: true,
        value: state.activeDatabase,
        options: state.databases.map((d) => ({
          value: d.name,
          label: conn.type === "redis"
            ? `DB ${d.name} (${d.tablesCount ?? 0} keys)`
            : d.tablesCount != null
              ? `${d.name} (${d.tablesCount})`
              : d.name,
        })),
        onChange: (nextDb) => {
          state.activeDatabase = nextDb;
          state.tableListScrollTop = 0;
          state.activeTable = conn.type === "redis" ? "*" : "";
          state.page = 1;
          state.sortBy = "";
          state.sortDir = "";
          void loadTables();
        },
      });
      const dbRow = document.createElement("div");
      dbRow.className = "adb-db-select-row";
      dbRow.appendChild(dbSel.el);

      const dbMoreBtn = createButton({
        label: "",
        variant: "ghost",
        size: "sm",
        icon: "more-horizontal",
        tooltip: "数据库操作（刷新 / 复制 / 删库）",
      });
      const dbDropdown = createDropdown({
        trigger: dbMoreBtn.el,
        items: [
          { key: "refresh", label: "刷新对象列表", icon: "refresh-cw" },
          { key: "copy", label: "复制数据库名", icon: "code-2" },
          ...(conn.type !== "redis"
            ? [
                { key: "dump-ddl", label: "导出整库 DDL (.sql)", icon: "file-up", divided: true },
                { key: "schema-diff", label: "跨库结构对比 (Schema Diff)", icon: "layers" },
              ]
            : []),
          { key: "drop-db", label: conn.type === "redis" ? "清空当前 DB (FLUSHDB)" : "删除当前数据库 (DROP)", icon: "trash-2", danger: true, divided: true },
        ],
        onSelect: (actionKey) => {
          if (actionKey === "refresh") {
            void loadTables();
          } else if (actionKey === "copy") {
            void copyText(state.activeDatabase, "数据库名");
          } else if (actionKey === "dump-ddl") {
            openDdlDumpModal({ conn, database: state.activeDatabase });
          } else if (actionKey === "schema-diff") {
            openSchemaDiffModal({
              connections: state.connections,
              activeConn: conn,
              activeDatabase: state.activeDatabase,
            });
          } else if (actionKey === "drop-db") {
            const targetDb = state.activeDatabase;
            if (!targetDb) return;
            openDangerConfirmModal({
              title: conn.type === "redis" ? `清空 Redis DB ${targetDb}` : `删除数据库「${targetDb}」`,
              warning: conn.type === "redis"
                ? `将执行 FLUSHDB 清空 DB ${targetDb} 下的全部 Key。`
                : `将永久删除数据库「${targetDb}」及其全部表和数据！`,
              targetName: targetDb,
              actionLabel: conn.type === "redis" ? "确认清空 DB" : "确认删库",
              isReadOnly: conn.readOnly !== false,
              onEditConnection: () => openConnectionModal({
                editing: conn,
                onSaved: (saved, all) => {
                  state.connections = all;
                  state.activeConnId = saved.id;
                  savePref("activeConnId", saved.id);
                  void loadDatabases();
                },
              }),
              onConfirm: async () => {
                await apiRequest("POST", "/api/db/drop-database", {
                  connection: conn.id,
                  database: targetDb,
                  confirmName: targetDb,
                });
                toast.success(conn.type === "redis" ? `已清空 Redis DB ${targetDb}` : `已删除数据库「${targetDb}」`);
                await loadDatabases();
              },
            });
          }
        },
      });
      dbRow.appendChild(dbDropdown.el);
      dbBlock.append(dbLbl, dbRow);
      sidebarHost.appendChild(dbBlock);
    } else if (conn.type === "sqlite" && conn.filePath) {
      const pathChip = document.createElement("div");
      pathChip.style.fontSize = "11px";
      pathChip.style.fontFamily = "var(--rui-font-mono)";
      pathChip.style.color = "var(--rui-text-muted)";
      pathChip.style.padding = "4px 8px";
      pathChip.style.background = "#f8fafc";
      pathChip.style.borderRadius = "8px";
      pathChip.style.overflow = "hidden";
      pathChip.style.textOverflow = "ellipsis";
      pathChip.style.whiteSpace = "nowrap";
      pathChip.setAttribute("data-tooltip", conn.filePath);
      pathChip.textContent = conn.filePath;
      sidebarHost.appendChild(pathChip);
    }

    // 3. 表 / 集合 / Key 过滤框
    const searchRow = document.createElement("div");
    searchRow.className = "adb-side-search";
    const filterInp = createInput({
      value: state.tableSearch,
      placeholder: conn.type === "redis" ? "SCAN 模式 (如 user:*)..." : "过滤表/集合名...",
      onInput: (v) => { state.tableSearch = v; },
    });
    filterInp.el.style.flex = "1";
    filterInp.el.addEventListener("keydown", (e: Event) => {
      if ((e as KeyboardEvent).key === "Enter") void loadTables();
    });
    const refreshTablesBtn = createButton({
      label: "",
      variant: "ghost",
      size: "sm",
      icon: "refresh-cw",
      tooltip: "刷新对象列表",
      onClick: () => void loadTables(),
    });
    searchRow.append(filterInp.el, refreshTablesBtn.el);
    sidebarHost.appendChild(searchRow);

    // 4. 对象列表
    const listLbl = document.createElement("div");
    listLbl.className = "adb-side-label";
    listLbl.innerHTML = `<span>${
      conn.type === "redis" ? "扫描 Keys" : conn.type === "mongodb" ? "集合列表" : "表与视图"
    }</span><span>${state.tables.length}</span>`;
    sidebarHost.appendChild(listLbl);

    const listEl = document.createElement("div");
    listEl.className = "adb-table-list";

    const openTableAction = (name: string, targetTab?: WorkspaceTab) => {
      state.activeTable = name;
      state.page = 1;
      state.sortBy = "";
      state.sortDir = "";
      state.dataSearch = "";
      state.dataWhere = "";
      state.preview = null;
      state.previewError = "";
      if (targetTab) {
        state.activeTab = targetTab;
        savePref("activeTab", targetTab);
      }
      if (targetTab) renderAll();
      else syncSidebarActiveTable();
      if (state.activeTab === "schema") void loadSchema();
      else if (state.activeTab === "data") void loadPreview();
    };

    const buildSampleQuery = (name: string): string => {
      if (conn.type === "mongodb") {
        return JSON.stringify({ collection: name, op: "find", filter: {}, sort: { _id: -1 }, limit: 50 }, null, 2);
      }
      if (conn.type === "redis") {
        return `TYPE ${JSON.stringify(name)}`;
      }
      if (conn.type === "mysql") {
        return `SELECT * FROM \`${name.replace(/`/g, "``")}\` LIMIT 50;`;
      }
      const qName = conn.type === "postgres" && name.includes(".")
        ? name.split(".").map((p) => `"${p.replace(/"/g, '""')}"`).join(".")
        : `"${name.replace(/"/g, '""')}"`;
      return `SELECT * FROM ${qName} LIMIT 50;`;
    };

    const addObjectItem = (name: string, type: string, metaText: string, iconName: string) => {
      const rowEl = document.createElement("div");
      rowEl.dataset.tableName = name;
      rowEl.className = state.activeTable === name ? "adb-table-item is-active" : "adb-table-item";

      const mainBtn = document.createElement("button");
      mainBtn.type = "button";
      mainBtn.className = "adb-table-item__main";
      const left = document.createElement("span");
      left.className = "adb-table-item__left";
      left.appendChild(createIcon(iconName, { size: 14 }));
      const nameSpan = document.createElement("span");
      nameSpan.className = "adb-table-item__name";
      nameSpan.textContent = name === "*" ? "* (浏览 Keys)" : name;
      left.appendChild(nameSpan);

      const meta = document.createElement("span");
      meta.className = "adb-table-item__meta";
      meta.textContent = metaText;

      mainBtn.append(left, meta);
      mainBtn.setAttribute("data-tooltip", name);
      mainBtn.addEventListener("click", () => {
        if (state.activeTable === name && state.preview) return;
        const nextTab = state.activeTab !== "data" && state.activeTab !== "schema" && state.activeTab !== "query"
          ? "data"
          : undefined;
        openTableAction(name, nextTab);
      });
      rowEl.appendChild(mainBtn);

      if (name !== "*") {
        const moreBtn = document.createElement("button");
        moreBtn.type = "button";
        moreBtn.className = "adb-table-item__more";
        moreBtn.setAttribute("aria-label", `${name} 更多操作`);
        moreBtn.setAttribute("data-tooltip", "更多操作");
        moreBtn.appendChild(createIcon("more-horizontal", { size: 14 }));

        const menuItems = [
          { key: "browse", label: "浏览数据", icon: "table" },
          { key: "schema", label: "查看结构与索引", icon: "layers" },
          { key: "query", label: "生成查询语句", icon: "terminal" },
          { key: "copy-name", label: "复制对象名称", icon: "code-2" },
          ...(conn.type !== "redis" ? [{ key: "copy-ddl", label: "复制 DDL / 索引定义", icon: "file-up" }] : []),
          ...(conn.type !== "redis" ? [{ key: "truncate", label: "清空数据 (TRUNCATE)", icon: "trash-2", danger: true, divided: true }] : []),
          { key: "drop", label: conn.type === "redis" ? "删除 Key (DEL)" : "删除对象 (DROP)", icon: "trash-2", danger: true, divided: conn.type === "redis" },
        ];

        const dd = createDropdown({
          trigger: moreBtn,
          items: menuItems,
          onSelect: async (key) => {
            if (key === "browse") {
              openTableAction(name, "data");
            } else if (key === "schema") {
              openTableAction(name, "schema");
            } else if (key === "query") {
              const q = buildSampleQuery(name);
              getActiveQueryTab(state).query = q;
              state.queryText = q;
              openTableAction(name, "query");
            } else if (key === "copy-name") {
              await copyText(name, "对象名称");
            } else if (key === "copy-ddl") {
              try {
                const res = await apiRequest<DbDescribeResult>("POST", "/api/db/describe", {
                  connection: conn.id,
                  database: state.activeDatabase || undefined,
                  table: name,
                });
                if (res.ddl) await copyText(res.ddl, "DDL");
                else toast.info("该对象暂无可导出的 DDL");
              } catch (err) {
                toast.error((err as Error).message);
              }
            } else if (key === "truncate") {
              openDangerConfirmModal({
                title: `清空表「${name}」数据`,
                warning: `将永久清空「${name}」中的全部数据行，表结构保留。`,
                targetName: name,
                actionLabel: "确认清空",
                isReadOnly: conn.readOnly !== false,
                onEditConnection: () => openConnectionModal({
                  editing: conn,
                  onSaved: (saved, all) => {
                    state.connections = all;
                    state.activeConnId = saved.id;
                    savePref("activeConnId", saved.id);
                    void loadDatabases();
                  },
                }),
                onConfirm: async () => {
                  await apiRequest("POST", "/api/db/truncate-table", {
                    connection: conn.id,
                    database: state.activeDatabase || undefined,
                    table: name,
                    confirmName: name,
                  });
                  toast.success(`已清空「${name}」`);
                  await loadTables();
                },
              });
            } else if (key === "drop") {
              openDangerConfirmModal({
                title: conn.type === "redis" ? `删除 Key「${name}」` : `删除对象「${name}」`,
                warning: `将永久删除「${name}」及其全部数据，无法恢复。`,
                targetName: name,
                actionLabel: "确认删除",
                isReadOnly: conn.readOnly !== false,
                onEditConnection: () => openConnectionModal({
                  editing: conn,
                  onSaved: (saved, all) => {
                    state.connections = all;
                    state.activeConnId = saved.id;
                    savePref("activeConnId", saved.id);
                    void loadDatabases();
                  },
                }),
                onConfirm: async () => {
                  await apiRequest("POST", "/api/db/drop-table", {
                    connection: conn.id,
                    database: state.activeDatabase || undefined,
                    table: name,
                    confirmName: name,
                  });
                  toast.success(`已删除「${name}」`);
                  if (state.activeTable === name) {
                    state.activeTable = "";
                    state.preview = null;
                    state.schemaInfo = null;
                  }
                  await loadTables();
                },
              });
            }
          },
        });
        rowEl.appendChild(dd.el);
      }

      listEl.appendChild(rowEl);
    };

    if (conn.type === "redis") {
      addObjectItem("*", "scan", "SCAN", "search");
    }

    if (state.tables.length === 0 && conn.type !== "redis") {
      listEl.appendChild(createEmpty({
        icon: "inbox",
        description: "无匹配对象",
      }).el);
    } else {
      for (const t of state.tables) {
        const iconName = conn.type === "redis"
          ? "key-round"
          : t.type === "view"
            ? "layers"
            : "table-2";
        const metaText = conn.type === "redis"
          ? t.type
          : t.rows != null
            ? String(t.rows)
            : (t.type === "view" ? "VIEW" : "");
        addObjectItem(t.name, t.type, metaText, iconName);
      }
    }

    sidebarHost.appendChild(listEl);
    listEl.scrollTop = state.tableListScrollTop;
    listEl.addEventListener("scroll", () => {
      state.tableListScrollTop = listEl.scrollTop;
    });
  }

  function renderAll(): void {
    root.innerHTML = "";
    const conn = activeConn();

    const shell = document.createElement("div");
    shell.className = "adb-shell";
    shell.dataset.sidebarCollapsed = String(state.sidebarCollapsed);

    // 1. 顶栏
    const topbar = document.createElement("header");
    topbar.className = "adb-topbar";

    const topLeft = document.createElement("div");
    topLeft.className = "adb-topbar-left";

    topLeft.appendChild(createButton({
      label: "",
      variant: "ghost",
      size: "sm",
      icon: state.sidebarCollapsed ? "panel-left-open" : "panel-left-close",
      tooltip: "折叠 / 展开左侧连接与表树",
      onClick: () => {
        state.sidebarCollapsed = !state.sidebarCollapsed;
        savePref("sidebarCollapsed", state.sidebarCollapsed);
        shell.dataset.sidebarCollapsed = String(state.sidebarCollapsed);
        renderAll();
      },
    }).el);

    const brand = document.createElement("div");
    brand.className = "adb-brand";
    const brandIcon = document.createElement("span");
    brandIcon.className = "adb-brand-icon";
    brandIcon.appendChild(createIcon("database", { size: 16 }));
    const brandText = document.createElement("span");
    brandText.textContent = "Database Viewer";
    brand.append(brandIcon, brandText);
    topLeft.appendChild(brand);

    if (conn) {
      const pill = document.createElement("div");
      pill.className = "adb-active-pill";
      pill.appendChild(createBadge({
        label: DRIVER_META[conn.type].shortLabel,
        variant: getDriverBadgeVariant(conn.type),
        dotStatus: state.previewError ? "err" : "live",
      }).el);
      const nameEl = document.createElement("span");
      nameEl.className = "adb-active-name";
      nameEl.textContent = conn.name;
      const metaEl = document.createElement("span");
      metaEl.className = "adb-active-meta";
      metaEl.textContent = conn.type === "sqlite"
        ? (conn.filePath || "")
        : `${conn.host || "127.0.0.1"}:${conn.port || DRIVER_META[conn.type].defaultPort}`;
      pill.append(nameEl, metaEl);
      pill.appendChild(createBadge({
        label: conn.readOnly !== false ? "只读" : "可写",
        variant: conn.readOnly !== false ? "success" : "warning",
      }).el);
      if (conn.sshTunnel?.enabled) {
        pill.appendChild(createBadge({
          label: conn.sshTunnel.agySshServer ? `SSH:${conn.sshTunnel.agySshServer}` : "SSH 隧道",
          variant: "brand",
        }).el);
      }
      topLeft.appendChild(pill);
    }

    if (state.serviceStatus) {
      topLeft.appendChild(createBadge({
        label: `后端异常: ${state.serviceStatus}`,
        variant: "danger",
        dotStatus: "err",
      }).el);
    }

    const topRight = document.createElement("div");
    topRight.className = "adb-topbar-right";

    if (conn) {
      const connActions = document.createElement("div");
      connActions.className = "adb-action-group";

      const testBtn = createButton({
        label: "测试",
        variant: "ghost",
        size: "sm",
        icon: "zap",
        tooltip: "测试当前数据库连接",
        onClick: async () => {
          testBtn.setLoading(true, "测试中");
          try {
            const r = await apiRequest<{ ok: boolean; version?: string; latencyMs?: number }>(
              "POST",
              "/api/connections/test",
              { connection: conn.id },
            );
            toast.success(`${conn.name} 连接正常 (${r.latencyMs ?? 0} ms) · ${r.version || ""}`);
          } catch (err) {
            toast.error((err as Error).message);
          } finally {
            testBtn.setLoading(false, "测试");
          }
        },
      });

      const editBtn = createButton({
        label: "编辑",
        variant: "ghost",
        size: "sm",
        icon: "pencil",
        tooltip: "编辑连接配置",
        onClick: () => openConnectionModal({
          editing: conn,
          onSaved: (saved, all) => {
            state.connections = all;
            state.activeConnId = saved.id;
            savePref("activeConnId", saved.id);
            void loadDatabases();
          },
        }),
      });

      const delTrigger = createButton({
        label: "",
        variant: "ghost",
        size: "sm",
        icon: "trash-2",
        tooltip: "删除当前连接",
      });
      const delPop = createPopconfirm({
        trigger: delTrigger.el,
        title: `确认删除连接「${conn.name}」？`,
        confirmText: "删除",
        onConfirm: async () => {
          try {
            const res = await apiRequest<{ ok: boolean; connections: DbConnection[] }>("DELETE", "/api/connections", {
              id: conn.id,
            });
            state.connections = res.connections || [];
            state.activeConnId = state.connections[0]?.id || "";
            savePref("activeConnId", state.activeConnId);
            toast.success(`已删除连接「${conn.name}」`);
            void loadDatabases();
          } catch (err) {
            toast.error((err as Error).message);
          }
        },
      });

      if (conn.type !== "redis") {
        connActions.appendChild(createButton({
          label: "DDL",
          variant: "ghost",
          size: "sm",
          icon: "file-up",
          tooltip: "导出当前数据库全部对象 DDL (.sql)",
          onClick: () => openDdlDumpModal({ conn, database: state.activeDatabase }),
        }).el);
        connActions.appendChild(createButton({
          label: "结构对比",
          variant: "ghost",
          size: "sm",
          icon: "layers",
          tooltip: "跨库 / 跨环境 Schema Diff 表结构差异对比",
          onClick: () => openSchemaDiffModal({
            connections: state.connections,
            activeConn: conn,
            activeDatabase: state.activeDatabase,
          }),
        }).el);
      }

      connActions.append(testBtn.el, editBtn.el, delPop.el);
      topRight.appendChild(connActions);
    }

    topRight.appendChild(createButton({
      label: "新建连接",
      variant: "primary",
      size: "sm",
      icon: "plus",
      onClick: () => openConnectionModal({
        onSaved: (saved, all) => {
          state.connections = all;
          state.activeConnId = saved.id;
          savePref("activeConnId", saved.id);
          void loadDatabases();
        },
      }),
    }).el);

    topRight.appendChild(createButton({
      label: "",
      variant: "ghost",
      size: "sm",
      icon: "x",
      tooltip: "关闭面板 (Esc)",
      onClick: closePanel,
    }).el);

    topbar.append(topLeft, topRight);
    shell.appendChild(topbar);

    // 2. 主体区域
    const body = document.createElement("div");
    body.className = "adb-body";

    sidebarHost = document.createElement("aside");
    sidebarHost.className = "adb-sidebar";
    renderSidebar();
    body.appendChild(sidebarHost);

    const main = document.createElement("main");
    main.className = "adb-main";

    if (!conn) {
      // 欢迎引导卡片
      const welcome = document.createElement("div");
      welcome.className = "adb-welcome";

      const actionWrap = document.createElement("div");
      actionWrap.style.display = "flex";
      actionWrap.style.flexDirection = "column";
      actionWrap.style.alignItems = "center";
      actionWrap.style.gap = "12px";

      const primaryCta = createButton({
        label: "添加第一个数据库连接",
        variant: "primary",
        size: "lg",
        icon: "plus",
        onClick: () => openConnectionModal({
          onSaved: (saved, all) => {
            state.connections = all;
            state.activeConnId = saved.id;
            savePref("activeConnId", saved.id);
            void loadDatabases();
          },
        }),
      });
      actionWrap.appendChild(primaryCta.el);

      const chips = document.createElement("div");
      chips.className = "adb-driver-chips";
      const presets: Array<{ type: DbDriverType; label: string }> = [
        { type: "sqlite", label: "SQLite 文件" },
        { type: "mysql", label: "MySQL" },
        { type: "postgres", label: "PostgreSQL" },
        { type: "mongodb", label: "MongoDB" },
        { type: "redis", label: "Redis" },
      ];
      for (const p of presets) {
        chips.appendChild(createButton({
          label: p.label,
          variant: "soft",
          size: "sm",
          icon: "database",
          onClick: () => openConnectionModal({
            presetType: p.type,
            onSaved: (saved, all) => {
              state.connections = all;
              state.activeConnId = saved.id;
              savePref("activeConnId", saved.id);
              void loadDatabases();
            },
          }),
        }).el);
      }
      actionWrap.appendChild(chips);

      const emptyCard = createCard({
        title: "快速接入你的本地或远程数据库",
        content: createEmpty({
          icon: "database",
          description: "支持 SQLite、MySQL / MariaDB、PostgreSQL、MongoDB 与 Redis；默认启用只读保护，并与 Antigravity MCP 工具共享连接配置。",
          action: actionWrap,
        }).el,
      });
      welcome.appendChild(emptyCard.el);
      main.appendChild(welcome);
      mainContentHost = null;
    } else {
      const mainHead = document.createElement("div");
      mainHead.className = "adb-main-head";

      const tabs = createTabs({
        value: state.activeTab,
        items: [
          { value: "data", label: "数据浏览", icon: "table" },
          { value: "schema", label: "结构与索引", icon: "layers" },
          { value: "query", label: "查询控制台", icon: "terminal" },
          { value: "history", label: "历史记录", icon: "clock" },
        ],
        onChange: (nextTab) => {
          state.activeTab = nextTab as WorkspaceTab;
          savePref("activeTab", state.activeTab);
          if (state.activeTab === "data" && state.activeTable && !state.preview) {
            void loadPreview();
          } else if (state.activeTab === "schema" && state.activeTable && state.activeTable !== "*") {
            void loadSchema();
          } else if (state.activeTab === "history") {
            void refreshHistory();
          } else {
            renderMainContent();
          }
        },
      });

      mainHead.appendChild(tabs.el);
      if (state.activeTable) {
        const rightMeta = document.createElement("div");
        rightMeta.className = "adb-toolbar-group";
        activeTableBadgeEl = createBadge({
          label: state.activeTable === "*" ? "Keys 模式" : state.activeTable,
          variant: "neutral",
        }).el;
        rightMeta.appendChild(activeTableBadgeEl);
        mainHead.appendChild(rightMeta);
      } else {
        activeTableBadgeEl = null;
      }

      mainContentHost = document.createElement("div");
      mainContentHost.className = "adb-main-content";
      main.append(mainHead, mainContentHost);
      renderMainContent();
    }

    body.appendChild(main);
    shell.appendChild(body);
    root.appendChild(shell);
  }

  /* ---------------- 侧边栏菜单挂载（参考 agy-ssh 实现） ---------------- */
  const SIDEBAR_ICON =
    '<svg class="agy-ic" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">' +
    '<ellipse cx="12" cy="5" rx="8.5" ry="3"/>' +
    '<path d="M3.5 5v14c0 1.66 3.8 3 8.5 3s8.5-1.34 8.5-3V5"/>' +
    '<path d="M3.5 12c0 1.66 3.8 3 8.5 3s8.5-1.34 8.5-3"/>' +
    "</svg>";

  function performMenuMount(): boolean {
    const nav = document.querySelector('[data-testid="sidebar-navigation-items"]');
    if (!nav) return false;
    let anchor: Element | null = nav.querySelector('a[href="/customizations"]');
    if (!anchor) {
      anchor = [...nav.querySelectorAll("a,button")].find((el) =>
        /customizations|plugins/i.test(el.textContent || ""),
      ) || null;
    }

    const existing = document.getElementById(ITEM_ID);
    if (existing) {
      if (anchor && anchor.parentElement === nav) {
        const isAfterAnchor = Boolean(
          anchor.compareDocumentPosition(existing) & Node.DOCUMENT_POSITION_FOLLOWING,
        );
        if (!isAfterAnchor) {
          anchor.insertAdjacentElement("afterend", existing);
        }
      }
      return !!anchor;
    }

    if (!anchor && nav.children.length === 0) return false;

    const item = document.createElement("button");
    item.id = ITEM_ID;
    item.type = "button";
    item.className = anchor
      ? anchor.className
      : "agy-button inline-flex items-center font-medium transition-colors select-none outline-none cursor-pointer flex-grow w-full justify-start font-normal min-w-0 gap-1.5 px-2 rounded-lg py-1.5 bg-transparent text-secondary-foreground hover:bg-sidebar-muted";
    item.title = "DataBase";
    item.setAttribute("aria-haspopup", "dialog");
    item.innerHTML = `${SIDEBAR_ICON}<span>DataBase</span>`;
    item.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      openPanel();
    });

    if (anchor && anchor.parentElement === nav) {
      let insertAfter: Element = anchor;
      while (insertAfter.nextElementSibling?.id?.startsWith("__agy_")) {
        insertAfter = insertAfter.nextElementSibling;
      }
      insertAfter.insertAdjacentElement("afterend", item);
    } else {
      nav.appendChild(item);
    }
    return !!anchor;
  }

  let moTimer: ReturnType<typeof setTimeout> | null = null;
  let observedMenuNav: Element | null = null;
  let observedMenuTargets: Element[] = [];

  const mo = new MutationObserver((records) => {
    if (panelDisposed || document.hidden || moTimer !== null) return;
    const scopeChanged = records.some((record) => record.target !== observedMenuNav);
    if (document.getElementById(ITEM_ID) && !scopeChanged) return;
    moTimer = setTimeout(() => {
      moTimer = null;
      mountMenuItem();
    }, 120);
  });

  function observeMenuMount(): void {
    const nav = document.querySelector('[data-testid="sidebar-navigation-items"]');
    const targets: Element[] = [];
    if (nav) {
      for (let target: Element | null = nav; target; target = target.parentElement) {
        targets.push(target);
      }
    } else {
      targets.push(document.body);
    }
    if (
      nav === observedMenuNav &&
      targets.length === observedMenuTargets.length &&
      targets.every((target, index) => target === observedMenuTargets[index])
    ) {
      return;
    }
    mo.disconnect();
    observedMenuNav = nav;
    observedMenuTargets = targets;
    for (const target of targets) {
      mo.observe(target, { childList: true, subtree: !nav });
    }
  }

  function mountMenuItem(): boolean {
    const mounted = performMenuMount();
    observeMenuMount();
    return mounted;
  }

  let tries = 0;
  let timer: ReturnType<typeof setInterval> | null = null;
  let keepAliveTimer: ReturnType<typeof setInterval> | null = null;

  function startMenuMaintenance(mounted: boolean): void {
    if (panelDisposed || document.hidden) return;
    if (mounted && timer !== null) {
      clearInterval(timer);
      timer = null;
    }
    if (!mounted && timer === null && tries <= 40) {
      timer = setInterval(() => {
        if (panelDisposed || document.hidden) return;
        tries++;
        if (mountMenuItem() || tries > 40) {
          if (timer !== null) clearInterval(timer);
          timer = null;
        }
      }, 400);
    }
    if (keepAliveTimer === null) {
      keepAliveTimer = setInterval(() => {
        if (panelDisposed || document.hidden) return;
        if (!document.getElementById(ITEM_ID)) mountMenuItem();
      }, 2000);
    }
  }

  function stopMenuMaintenance(): void {
    if (timer !== null) clearInterval(timer);
    if (keepAliveTimer !== null) clearInterval(keepAliveTimer);
    if (moTimer !== null) clearTimeout(moTimer);
    timer = null;
    keepAliveTimer = null;
    moTimer = null;
  }

  function handleVisibilityChange(): void {
    if (panelDisposed) return;
    if (document.hidden) {
      stopMenuMaintenance();
      return;
    }
    startMenuMaintenance(mountMenuItem());
  }
  document.addEventListener("visibilitychange", handleVisibilityChange);

  startMenuMaintenance(mountMenuItem());

  w.__agy_db_open = openPanel;
  w.__agy_db_ver = PANEL_VERSION;
  w.__agy_db_cleanup = () => {
    panelDisposed = true;
    document.removeEventListener("visibilitychange", handleVisibilityChange);
    document.removeEventListener("keydown", onDocKeyDown);
    try { mo.disconnect(); } catch {}
    try { stopMenuMaintenance(); } catch {}
    try { tooltipCtrl.destroy(); } catch {}
    document.getElementById(ROOT_ID)?.remove();
    document.getElementById(ITEM_ID)?.remove();
    document.getElementById(STYLE_ID)?.remove();
  };

  if (wasOpen) {
    setTimeout(() => {
      try { openPanel(); } catch {}
    }, 60);
  }

  w.__agy_db_inject_status__ = "injected";
  return "injected";
})();
