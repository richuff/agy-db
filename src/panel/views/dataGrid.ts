/**
 * dataGrid.ts — 数据浏览视图（表格/文档/Redis 键值分页浏览、筛选、排序、导出、行详情抽屉）
 */
import {
  createAlert,
  createButton,
  createEmpty,
  createInput,
  createSelect,
  createSkeleton,
} from "richuff-ui/vanilla";
import type { DbConnection } from "../api";
import { savePref, type PanelState } from "../state";
import {
  createSmartPagination,
  exportRowsAsCsv,
  exportRowsAsJson,
  openRowDetailDrawer,
  renderRichDataTable,
} from "../utils";

export function renderDataGridView(
  container: HTMLElement,
  state: PanelState,
  activeConn: DbConnection,
  actions: {
    reloadPreview: () => void;
    selectTable: (table: string) => void;
  },
): void {
  container.innerHTML = "";

  if (!state.activeTable && !state.previewError) {
    container.appendChild(createEmpty({
      icon: "table",
      description: activeConn.type === "redis"
        ? "在左侧选择任意 Redis Key，或选择「* (全部 Keys)」查看键值内容"
        : "请在左侧选择一张表或集合以浏览数据",
    }).el);
    return;
  }

  let whereInputRef: ReturnType<typeof createInput> | null = null;
  const rows = state.preview?.rows || [];
  const cols = state.preview?.columns || [];

  // 1. 工具栏（即使查询出错也始终保留，方便直接修改 WHERE 或点击重置）
  if (state.activeTable) {
  const toolbar = document.createElement("div");
  toolbar.className = "adb-toolbar";

  const leftGroup = document.createElement("div");
  leftGroup.className = "adb-toolbar-group";

  if (activeConn.type === "redis" && state.activeTable !== "*") {
    leftGroup.appendChild(createButton({
      label: "返回 Keys 列表",
      variant: "soft",
      size: "sm",
      icon: "layers",
      onClick: () => actions.selectTable("*"),
    }).el);
  }

  const searchInput = createInput({
    value: state.dataSearch,
    placeholder: activeConn.type === "redis"
      ? "Key 模式或值过滤..."
      : activeConn.type === "mongodb"
        ? "全文搜索字符串字段..."
        : "快速模糊搜索全部列...",
    onInput: (v) => { state.dataSearch = v; },
  });
  searchInput.el.style.width = "210px";
  searchInput.el.addEventListener("keydown", (e: Event) => {
    if ((e as KeyboardEvent).key === "Enter") {
      state.page = 1;
      actions.reloadPreview();
    }
  });
  leftGroup.appendChild(searchInput.el);

  if (activeConn.type !== "redis") {
    const whereInput = createInput({
      value: state.dataWhere,
      placeholder: activeConn.type === "mongodb"
        ? 'JSON 过滤: {"status":"active"}'
        : "WHERE 条件（如 id > 10）",
      onInput: (v) => { state.dataWhere = v; },
    });
    whereInputRef = whereInput;
    whereInput.el.style.width = "230px";
    whereInput.el.style.fontFamily = "var(--rui-font-mono)";
    whereInput.el.style.fontSize = "12px";
    whereInput.el.addEventListener("keydown", (e: Event) => {
      if ((e as KeyboardEvent).key === "Enter") {
        state.page = 1;
        actions.reloadPreview();
      }
    });
    leftGroup.appendChild(whereInput.el);
  }

  leftGroup.appendChild(createButton({
    label: "查询",
    variant: "primary",
    size: "sm",
    icon: "search",
    onClick: () => {
      state.page = 1;
      actions.reloadPreview();
    },
  }).el);

  if (state.dataSearch || state.dataWhere || state.sortBy) {
    leftGroup.appendChild(createButton({
      label: "重置",
      variant: "ghost",
      size: "sm",
      onClick: () => {
        state.dataSearch = "";
        state.dataWhere = "";
        state.sortBy = "";
        state.sortDir = "";
        state.page = 1;
        actions.reloadPreview();
      },
    }).el);
  }

  const rightGroup = document.createElement("div");
  rightGroup.className = "adb-toolbar-group";

  const pageSizeSel = createSelect({
    searchable: false,
    value: String(state.pageSize),
    options: [
      { value: "25", label: "25 / 页" },
      { value: "50", label: "50 / 页" },
      { value: "100", label: "100 / 页" },
      { value: "200", label: "200 / 页" },
    ],
    onChange: (val) => {
      state.pageSize = Number(val) || 50;
      savePref("pageSize", state.pageSize);
      state.page = 1;
      actions.reloadPreview();
    },
  });
  pageSizeSel.el.style.minWidth = "108px";
  rightGroup.appendChild(pageSizeSel.el);

  rightGroup.appendChild(createButton({
    label: "CSV",
    variant: "secondary",
    size: "sm",
    icon: "download",
    disabled: rows.length === 0,
    tooltip: "导出当前页为 CSV",
    onClick: () => exportRowsAsCsv(`${state.activeTable}.csv`, cols, rows),
  }).el);

  rightGroup.appendChild(createButton({
    label: "JSON",
    variant: "secondary",
    size: "sm",
    icon: "code-2",
    disabled: rows.length === 0,
    tooltip: "导出当前页为 JSON",
    onClick: () => exportRowsAsJson(`${state.activeTable}.json`, rows),
  }).el);

  rightGroup.appendChild(createButton({
    label: "",
    variant: "ghost",
    size: "sm",
    icon: "refresh-cw",
    tooltip: "刷新数据",
    onClick: () => actions.reloadPreview(),
  }).el);

  toolbar.append(leftGroup, rightGroup);
  container.appendChild(toolbar);
  }

  // 2. 内联错误提示（不顶掉工具栏与已有表格列头）
  if (state.previewError) {
    container.appendChild(createAlert({
      type: "error",
      title: state.activeTable ? "查询或过滤条件执行失败" : "加载数据库对象失败",
      description: state.previewError,
      closable: true,
      onClose: () => { state.previewError = ""; },
    }).el);
    if (!state.activeTable || !state.preview) return;
  }

  // 3. 加载骨架屏
  const gridBox = document.createElement("div");
  gridBox.className = "adb-grid-box";

  if (state.previewLoading && !state.preview) {
    const skelWrap = document.createElement("div");
    skelWrap.style.padding = "18px";
    skelWrap.style.display = "flex";
    skelWrap.style.flexDirection = "column";
    skelWrap.style.gap = "10px";
    for (let i = 0; i < 7; i++) {
      skelWrap.appendChild(createSkeleton({ height: "28px", width: i === 0 ? "60%" : "100%" }).el);
    }
    gridBox.appendChild(skelWrap);
    container.appendChild(gridBox);
    return;
  }

  const scrollArea = document.createElement("div");
  scrollArea.className = "adb-grid-scroll";

  if (!state.preview || cols.length === 0) {
    scrollArea.appendChild(createEmpty({
      icon: "inbox",
      description: "当前结果集为空",
    }).el);
  } else {
    const tableEl = renderRichDataTable({
      columns: cols,
      rows,
      sortBy: state.sortBy,
      sortDir: state.sortDir,
      sortable: activeConn.type !== "redis",
      onSortChange: (next) => {
        state.sortBy = next.key;
        state.sortDir = next.dir;
        state.page = 1;
        actions.reloadPreview();
      },
      columnTooltip: activeConn.type === "mongodb"
        ? "点击将该字段填入 JSON 过滤（点击右侧箭头排序）"
        : "点击将该字段填入 WHERE 条件（点击右侧箭头排序）",
      onColumnClick: activeConn.type === "redis"
        ? undefined
        : (colKey) => {
            if (!whereInputRef) return;
            const cur = whereInputRef.getValue();
            let nextVal = "";
            if (activeConn.type === "mongodb") {
              const trimmed = cur.trim();
              if (!trimmed) {
                nextVal = `{"${colKey}": ""}`;
              } else if (trimmed.endsWith("}")) {
                const body = trimmed.slice(0, -1).trimEnd();
                const sep = body === "{" || body.endsWith(",") ? "" : ", ";
                nextVal = `${body}${sep}"${colKey}": ""}`;
              } else {
                nextVal = `${cur} "${colKey}": `;
              }
            } else {
              const ident = /^[A-Za-z_][A-Za-z0-9_]*$/.test(colKey)
                ? colKey
                : activeConn.type === "mysql"
                  ? "`" + colKey.replace(/`/g, "``") + "`"
                  : '"' + colKey.replace(/"/g, '""') + '"';
              const trimmed = cur.trimEnd();
              if (!trimmed) {
                nextVal = `${ident} `;
              } else if (/(?:\bAND|\bOR|\(|,)$/i.test(trimmed)) {
                nextVal = `${trimmed} ${ident} `;
              } else {
                nextVal = `${trimmed} AND ${ident} `;
              }
            }
            state.dataWhere = nextVal;
            whereInputRef.setValue(nextVal);
            whereInputRef.el.focus();
            if (whereInputRef.el instanceof HTMLInputElement) {
              const pos = activeConn.type === "mongodb" && nextVal.endsWith('""}')
                ? nextVal.length - 2
                : nextVal.length;
              whereInputRef.el.setSelectionRange(pos, pos);
            }
          },
      onRowClick: (row, idx) => {
        if (activeConn.type === "redis" && state.activeTable === "*" && typeof row.key === "string") {
          actions.selectTable(row.key);
          return;
        }
        openRowDetailDrawer({
          title: `${state.activeTable} · 第 ${(state.page - 1) * state.pageSize + idx + 1} 条详情`,
          row,
          columns: cols,
        });
      },
    });
    scrollArea.appendChild(tableEl);
  }

  gridBox.appendChild(scrollArea);

  // 3. 底部分页与状态栏
  if (state.preview) {
    const footer = document.createElement("div");
    footer.className = "adb-grid-footer";

    const metaLeft = document.createElement("div");
    metaLeft.style.display = "flex";
    metaLeft.style.alignItems = "center";
    metaLeft.style.gap = "10px";
    const timing = document.createElement("span");
    timing.style.fontSize = "12px";
    timing.style.color = "var(--rui-text-muted)";
    timing.textContent = `耗时 ${state.preview.executionMs ?? 0} ms`;
    metaLeft.appendChild(timing);

    if (state.preview.queryPreview) {
      const qPrev = document.createElement("span");
      qPrev.className = "adb-query-preview";
      qPrev.setAttribute("data-tooltip", state.preview.queryPreview);
      qPrev.textContent = state.preview.queryPreview;
      metaLeft.appendChild(qPrev);
    }

    const pager = createSmartPagination({
      page: state.preview.page,
      pageSize: state.preview.pageSize,
      total: state.preview.total,
      onChange: (nextPage) => {
        state.page = nextPage;
        actions.reloadPreview();
      },
    });

    footer.append(metaLeft, pager);
    gridBox.appendChild(footer);
  }

  container.appendChild(gridBox);
}
