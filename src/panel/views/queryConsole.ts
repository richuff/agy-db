/**
 * queryConsole.ts — SQL / MongoDB / Redis 查询控制台 + 受控写入二次确认 + 历史记录视图
 */
import {
  createAlert,
  createBadge,
  createButton,
  createCard,
  createEmpty,
  createInput,
  createModal,
  createPopconfirm,
  toast,
} from "richuff-ui/vanilla";
import { apiRequest, type DbConnection, type DbQueryResult } from "../api";
import type { PanelState } from "../state";
import {
  DRIVER_META,
  copyText,
  exportRowsAsCsv,
  exportRowsAsJson,
  formatTime,
  getDriverBadgeVariant,
  renderRichDataTable,
} from "../utils";

export function renderQueryConsoleView(
  container: HTMLElement,
  state: PanelState,
  activeConn: DbConnection,
  actions: {
    rerender: () => void;
    refreshHistory: () => Promise<void>;
  },
): void {
  container.innerHTML = "";
  const meta = DRIVER_META[activeConn.type];
  if (!state.queryText) {
    state.queryText = meta.snippets[0]?.query || "";
  }

  const runQuery = async (allowWrite = false) => {
    const q = state.queryText.trim();
    if (!q) {
      toast.warning("请输入查询语句");
      return;
    }
    state.queryLoading = true;
    state.queryError = "";
    actions.rerender();

    try {
      const res = await apiRequest<DbQueryResult>("POST", "/api/db/query", {
        connection: activeConn.id,
        database: state.activeDatabase || undefined,
        query: q,
        allowWrite,
        limit: 500,
        source: "ui",
      });

      if (res.needsConfirmation) {
        state.queryLoading = false;
        actions.rerender();
        openWriteConfirmModal({
          summary: res.summary || "受控写入确认",
          warning: res.warning || "该操作将修改数据库内容",
          riskLevel: res.riskLevel || "medium",
          query: q,
          onConfirm: () => void runQuery(true),
        });
        return;
      }

      if (!res.ok) {
        state.queryError = res.error || "执行失败";
        state.queryResult = null;
      } else {
        state.queryResult = res;
        state.queryError = "";
        toast.success(`执行成功 · ${res.rowCount ?? 0} 行 (${res.executionMs ?? 0} ms)`);
      }
      void actions.refreshHistory();
    } catch (err) {
      state.queryError = (err as Error).message;
      state.queryResult = null;
    } finally {
      state.queryLoading = false;
      actions.rerender();
    }
  };

  // 1. 编辑器卡片
  const editorWrap = document.createElement("div");
  editorWrap.className = "adb-console-editor";

  const textarea = createInput({
    textarea: true,
    rows: 5,
    value: state.queryText,
    placeholder: meta.placeholder,
    className: "adb-sql-textarea",
    onInput: (v) => { state.queryText = v; },
  });
  textarea.el.addEventListener("keydown", (e: Event) => {
    const ke = e as KeyboardEvent;
    if ((ke.ctrlKey || ke.metaKey) && ke.key === "Enter") {
      ke.preventDefault();
      void runQuery(false);
    }
  });
  editorWrap.appendChild(textarea.el);

  const actionRow = document.createElement("div");
  actionRow.style.display = "flex";
  actionRow.style.alignItems = "center";
  actionRow.style.justifyContent = "space-between";
  actionRow.style.gap = "8px";
  actionRow.style.flexWrap = "wrap";

  const snippetsWrap = document.createElement("div");
  snippetsWrap.className = "adb-snippets";
  for (const s of meta.snippets) {
    snippetsWrap.appendChild(createButton({
      label: s.label,
      variant: "soft",
      size: "sm",
      onClick: () => {
        state.queryText = s.query;
        textarea.setValue(s.query);
      },
    }).el);
  }

  const btnsWrap = document.createElement("div");
  btnsWrap.style.display = "flex";
  btnsWrap.style.alignItems = "center";
  btnsWrap.style.gap = "8px";

  btnsWrap.appendChild(createBadge({
    label: activeConn.readOnly !== false ? "只读保护中" : "受控可写",
    variant: activeConn.readOnly !== false ? "success" : "warning",
    dotStatus: activeConn.readOnly !== false ? "live" : "warn",
  }).el);

  btnsWrap.appendChild(createButton({
    label: "清空",
    variant: "ghost",
    size: "sm",
    onClick: () => {
      state.queryText = "";
      textarea.setValue("");
    },
  }).el);

  const runBtn = createButton({
    label: "执行 (Ctrl+Enter)",
    variant: "primary",
    size: "sm",
    icon: "play",
    loading: state.queryLoading,
    onClick: () => void runQuery(false),
  });
  btnsWrap.appendChild(runBtn.el);

  actionRow.append(snippetsWrap, btnsWrap);
  editorWrap.appendChild(actionRow);

  container.appendChild(createCard({
    title: `${meta.label} 控制台`,
    content: editorWrap,
  }).el);

  // 2. 执行结果区
  if (state.queryError) {
    container.appendChild(createAlert({
      type: "error",
      title: "查询被拦截或执行出错",
      description: state.queryError,
    }).el);
    return;
  }

  if (!state.queryResult) {
    container.appendChild(createEmpty({
      icon: "terminal",
      description: "输入语句后点击「执行」或按 Ctrl+Enter 查看结果",
    }).el);
    return;
  }

  const res = state.queryResult;
  const resultBox = document.createElement("div");
  resultBox.className = "adb-grid-box";

  const resHead = document.createElement("div");
  resHead.className = "adb-grid-footer";
  resHead.style.borderTop = "none";
  resHead.style.borderBottom = "1px solid var(--rui-border-hairline)";

  const infoGroup = document.createElement("div");
  infoGroup.className = "adb-toolbar-group";
  infoGroup.appendChild(createBadge({
    label: `${res.rowCount ?? 0} 行 · ${res.executionMs ?? 0} ms`,
    variant: "brand",
  }).el);
  if (res.truncated) {
    infoGroup.appendChild(createBadge({
      label: "结果已截断至预览上限",
      variant: "warning",
    }).el);
  }

  const viewActions = document.createElement("div");
  viewActions.className = "adb-toolbar-group";
  viewActions.appendChild(createButton({
    label: state.queryViewMode === "table" ? "切到 JSON" : "切到表格",
    variant: "secondary",
    size: "sm",
    icon: state.queryViewMode === "table" ? "code-2" : "table",
    onClick: () => {
      state.queryViewMode = state.queryViewMode === "table" ? "json" : "table";
      actions.rerender();
    },
  }).el);

  const cols = res.columns || [];
  const rows = res.rows || [];
  viewActions.appendChild(createButton({
    label: "CSV",
    variant: "secondary",
    size: "sm",
    icon: "download",
    disabled: rows.length === 0,
    onClick: () => exportRowsAsCsv("query-result.csv", cols, rows),
  }).el);
  viewActions.appendChild(createButton({
    label: "JSON",
    variant: "secondary",
    size: "sm",
    icon: "code-2",
    disabled: rows.length === 0,
    onClick: () => exportRowsAsJson("query-result.json", rows),
  }).el);

  resHead.append(infoGroup, viewActions);
  resultBox.appendChild(resHead);

  const bodyScroll = document.createElement("div");
  bodyScroll.className = "adb-grid-scroll";
  if (state.queryViewMode === "json") {
    const pre = document.createElement("pre");
    pre.className = "adb-code-pre";
    pre.style.border = "none";
    pre.style.borderRadius = "0";
    pre.style.maxHeight = "none";
    pre.textContent = JSON.stringify(rows, null, 2);
    bodyScroll.appendChild(pre);
  } else {
    bodyScroll.appendChild(renderRichDataTable({
      columns: cols,
      rows,
      sortable: true,
    }));
  }
  resultBox.appendChild(bodyScroll);
  container.appendChild(resultBox);
}

function openWriteConfirmModal(opts: {
  summary: string;
  warning: string;
  riskLevel: "medium" | "high";
  query: string;
  onConfirm: () => void;
}): void {
  const wrap = document.createElement("div");
  wrap.className = "adb-portal-scope";
  wrap.style.display = "flex";
  wrap.style.flexDirection = "column";
  wrap.style.gap = "12px";

  wrap.appendChild(createAlert({
    type: opts.riskLevel === "high" ? "error" : "warning",
    title: opts.summary,
    description: opts.warning,
  }).el);

  const pre = document.createElement("pre");
  pre.className = "adb-code-pre";
  pre.textContent = opts.query;
  wrap.appendChild(pre);

  const footer = document.createElement("div");
  footer.style.display = "flex";
  footer.style.gap = "8px";
  footer.appendChild(createButton({
    label: "取消",
    variant: "secondary",
    size: "sm",
    onClick: () => modal.close(),
  }).el);
  footer.appendChild(createButton({
    label: "确认执行",
    variant: "danger",
    size: "sm",
    icon: "triangle-alert",
    onClick: () => {
      modal.close();
      opts.onConfirm();
    },
  }).el);

  const modal = createModal({
    title: "受控写入安全确认",
    content: wrap,
    footer,
  });
  modal.open();
}

export function renderHistoryView(
  container: HTMLElement,
  state: PanelState,
  actions: {
    loadIntoConsole: (query: string) => void;
    clearHistory: () => Promise<void>;
  },
): void {
  container.innerHTML = "";

  const toolbar = document.createElement("div");
  toolbar.className = "adb-toolbar";
  const left = document.createElement("div");
  left.style.fontWeight = "600";
  left.textContent = `最近查询历史 (${state.history.length})`;

  const clearTrigger = createButton({
    label: "清空历史",
    variant: "danger",
    size: "sm",
    icon: "trash-2",
    disabled: state.history.length === 0,
  });
  const clearPop = createPopconfirm({
    trigger: clearTrigger.el,
    title: "确认清空全部查询历史记录？",
    confirmText: "确认清空",
    onConfirm: () => void actions.clearHistory(),
  });
  toolbar.append(left, clearPop.el);
  container.appendChild(toolbar);

  if (state.history.length === 0) {
    container.appendChild(createEmpty({
      icon: "clock",
      description: "暂无查询执行记录",
    }).el);
    return;
  }

  const list = document.createElement("div");
  list.className = "adb-scroll-pane";
  for (const item of state.history) {
    const row = document.createElement("div");
    row.className = "adb-history-item";

    const head = document.createElement("div");
    head.className = "adb-history-head";

    const metaWrap = document.createElement("div");
    metaWrap.className = "adb-toolbar-group";
    metaWrap.appendChild(createBadge({
      label: item.ok ? "成功" : "失败",
      variant: item.ok ? "success" : "danger",
      dotStatus: item.ok ? "live" : "err",
    }).el);
    metaWrap.appendChild(createBadge({
      label: `${item.connection} · ${item.type}`,
      variant: getDriverBadgeVariant(item.type),
    }).el);
    const timeEl = document.createElement("span");
    timeEl.style.fontSize = "11.5px";
    timeEl.style.color = "var(--rui-text-muted)";
    timeEl.textContent = `${formatTime(item.at)}${item.executionMs != null ? ` · ${item.executionMs} ms` : ""}`;
    metaWrap.appendChild(timeEl);

    const btns = document.createElement("div");
    btns.className = "adb-toolbar-group";
    btns.appendChild(createButton({
      label: "复制",
      variant: "ghost",
      size: "sm",
      onClick: () => void copyText(item.query, "查询语句"),
    }).el);
    btns.appendChild(createButton({
      label: "载入控制台",
      variant: "soft",
      size: "sm",
      icon: "play",
      onClick: () => actions.loadIntoConsole(item.query),
    }).el);

    head.append(metaWrap, btns);

    const code = document.createElement("div");
    code.className = "adb-history-sql";
    code.textContent = item.query;

    row.append(head, code);
    if (item.error) {
      const errEl = document.createElement("div");
      errEl.style.fontSize = "12px";
      errEl.style.color = "var(--rui-danger)";
      errEl.textContent = item.error;
      row.appendChild(errEl);
    }
    list.appendChild(row);
  }
  container.appendChild(list);
}
