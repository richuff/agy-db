/**
 * queryConsole.ts — 多标签 SQL/MongoDB/Redis 查询控制台、自动补全、SQL 格式化、一键 EXPLAIN 与历史记录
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
import {
  apiRequest,
  type DbConnection,
  type DbDriverType,
  type DbExplainResult,
  type DbQueryResult,
} from "../api";
import { createQueryTab, getActiveQueryTab, type PanelState } from "../state";
import {
  DRIVER_META,
  copyText,
  exportRowsAsCsv,
  exportRowsAsJson,
  formatTime,
  getDriverBadgeVariant,
  renderRichDataTable,
} from "../utils";

const SQL_KEYWORDS = [
  "SELECT", "FROM", "WHERE", "AND", "OR", "NOT", "IN", "IS NULL", "IS NOT NULL",
  "ORDER BY", "GROUP BY", "HAVING", "LIMIT", "OFFSET", "INNER JOIN", "LEFT JOIN",
  "RIGHT JOIN", "ON", "AS", "DISTINCT", "COUNT(*)", "SUM(", "AVG(", "MIN(", "MAX(",
  "INSERT INTO", "VALUES", "UPDATE", "SET", "DELETE FROM", "LIKE", "BETWEEN", "CASE WHEN",
];

const REDIS_COMMANDS = [
  "GET", "SET", "MGET", "DEL", "EXISTS", "TTL", "PTTL", "EXPIRE", "PERSIST", "TYPE",
  "HGET", "HGETALL", "HSET", "HDEL", "HLEN", "LRANGE", "LLEN", "RPUSH", "LPUSH",
  "SMEMBERS", "SCARD", "SADD", "SREM", "ZRANGE", "ZCARD", "ZADD", "ZREM", "SCAN", "INFO", "DBSIZE",
];

export function formatQueryText(raw: string, type: DbDriverType): string {
  const src = String(raw || "").trim();
  if (!src) return "";
  if (type === "mongodb") {
    try {
      return JSON.stringify(JSON.parse(src), null, 2);
    } catch {
      return src;
    }
  }
  if (type === "redis") {
    return src.replace(/\s+/g, " ").trim();
  }

  // SQL 轻量格式化（保留字符串/引号标识符字面量）
  const literals: string[] = [];
  const placeholder = (i: number) => `__LIT_${i}__`;
  let work = src.replace(/'(?:''|[^'])*'|"(?:""|[^"])*"|`(?:``|[^`])*`/g, (m) => {
    const idx = literals.length;
    literals.push(m);
    return placeholder(idx);
  });

  work = work.replace(/\s+/g, " ").trim();
  const clausePatterns: Array<[RegExp, string | ((m: string) => string)]> = [
    [/\b(select)\b/gi, "SELECT"],
    [/\b(distinct)\b/gi, "DISTINCT"],
    [/\b(from)\b/gi, "\nFROM"],
    [/\b(inner\s+join)\b/gi, "\nINNER JOIN"],
    [/\b(left\s+(?:outer\s+)?join)\b/gi, "\nLEFT JOIN"],
    [/\b(right\s+(?:outer\s+)?join)\b/gi, "\nRIGHT JOIN"],
    [/\b(full\s+(?:outer\s+)?join)\b/gi, "\nFULL JOIN"],
    [/\b(cross\s+join)\b/gi, "\nCROSS JOIN"],
    [/(?<!INNER |LEFT |RIGHT |FULL |CROSS )\b(join)\b/gi, "\nJOIN"],
    [/\b(where)\b/gi, "\nWHERE"],
    [/\b(group\s+by)\b/gi, "\nGROUP BY"],
    [/\b(having)\b/gi, "\nHAVING"],
    [/\b(order\s+by)\b/gi, "\nORDER BY"],
    [/\b(limit)\b/gi, "\nLIMIT"],
    [/\b(offset)\b/gi, "\nOFFSET"],
    [/\b(union\s+all|union)\b/gi, (m: string) => `\n${m.toUpperCase()}\n`],
    [/\b(insert\s+into)\b/gi, "INSERT INTO"],
    [/\b(values)\b/gi, "\nVALUES"],
    [/\b(update)\b/gi, "UPDATE"],
    [/\b(set)\b/gi, "\nSET"],
    [/\b(delete\s+from)\b/gi, "DELETE FROM"],
    [/\b(and)\b/gi, "\n  AND"],
    [/\b(or)\b/gi, "\n  OR"],
    [/\b(on|as|in|not|null|is|like|between|desc|asc|case|when|then|else|end)\b/gi, (m: string) => m.toUpperCase()],
  ];

  for (const [re, rep] of clausePatterns) {
    work = typeof rep === "function" ? work.replace(re, rep) : work.replace(re, rep);
  }
  work = work.replace(/[ \t]+\n/g, "\n").replace(/\n{2,}/g, "\n").trim();
  work = work.replace(/__LIT_(\d+)__/g, (_, n) => literals[Number(n)] ?? "");
  return work;
}

interface SuggestionItem {
  label: string;
  insert: string;
  kind: string;
}

function computeSuggestions(
  text: string,
  caret: number,
  state: PanelState,
  activeConn: DbConnection,
): { replaceStart: number; items: SuggestionItem[] } | null {
  const before = text.slice(0, caret);

  if (activeConn.type === "mongodb") return null;

  if (activeConn.type === "redis") {
    const m = before.match(/(?:^|\s)([A-Za-z0-9:_-]+)$/);
    if (!m) return null;
    const prefix = m[1];
    const replaceStart = caret - prefix.length;
    const isFirstWord = before.trim().length === prefix.length;
    const items: SuggestionItem[] = [];
    if (isFirstWord) {
      for (const cmd of REDIS_COMMANDS) {
        if (cmd.toLowerCase().startsWith(prefix.toLowerCase())) {
          items.push({ label: cmd, insert: cmd + " ", kind: "Redis 命令" });
        }
      }
    } else {
      for (const t of state.tables) {
        if (t.name !== "*" && t.name.toLowerCase().includes(prefix.toLowerCase())) {
          items.push({ label: t.name, insert: t.name, kind: `Key (${t.type})` });
        }
      }
    }
    return items.length > 0 ? { replaceStart, items: items.slice(0, 12) } : null;
  }

  // SQL 自动补全：支持 `table.col` 和一般前缀
  const dotMatch = before.match(/([A-Za-z_][A-Za-z0-9_]*)\.([A-Za-z0-9_]*)$/);
  const cacheKey = `${activeConn.id}:${state.activeDatabase || "default"}`;
  const colMap = state.schemaColumnsCache[cacheKey] || {};

  if (dotMatch) {
    const tblName = dotMatch[1];
    const colPrefix = dotMatch[2].toLowerCase();
    const replaceStart = caret - dotMatch[2].length;
    const exactCols = colMap[tblName] || Object.entries(colMap).find(([k]) => k.toLowerCase() === tblName.toLowerCase())?.[1] || [];
    const items: SuggestionItem[] = exactCols
      .filter((c) => !colPrefix || c.toLowerCase().startsWith(colPrefix))
      .map((c) => ({ label: c, insert: c, kind: `${tblName} 字段` }));
    return items.length > 0 ? { replaceStart, items: items.slice(0, 14) } : null;
  }

  const wordMatch = before.match(/([A-Za-z_][A-Za-z0-9_]*)$/);
  if (!wordMatch) return null;
  const prefix = wordMatch[1];
  const lowerPrefix = prefix.toLowerCase();
  const replaceStart = caret - prefix.length;

  const beforeWord = before.slice(0, replaceStart).trimEnd();
  const expectTable = /\b(FROM|JOIN|UPDATE|INTO|TABLE|DESCRIBE)$/i.test(beforeWord);

  // 识别当前 SQL 中引用到的表
  const mentionedTables = new Set<string>();
  const refMatches = text.matchAll(/\b(?:FROM|JOIN|UPDATE|INTO)\s+[`"]?([A-Za-z0-9_.]+)[`"]?/gi);
  for (const rm of refMatches) {
    if (rm[1]) mentionedTables.add(rm[1]);
  }
  if (state.activeTable && state.activeTable !== "*") {
    mentionedTables.add(state.activeTable);
  }

  const items: SuggestionItem[] = [];
  const seen = new Set<string>();
  const push = (label: string, insert: string, kind: string) => {
    const k = `${kind}:${label}`;
    if (seen.has(k)) return;
    seen.add(k);
    items.push({ label, insert, kind });
  };

  if (expectTable) {
    for (const t of state.tables) {
      if (t.name.toLowerCase().includes(lowerPrefix)) {
        push(t.name, t.name, t.type || "表");
      }
    }
  } else {
    // 先推荐当前涉及表的字段
    for (const tbl of mentionedTables) {
      const cols = colMap[tbl] || [];
      for (const c of cols) {
        if (c.toLowerCase().startsWith(lowerPrefix)) {
          push(c, c, `${tbl} 字段`);
        }
      }
    }
    // 推荐表名
    for (const t of state.tables) {
      if (t.name.toLowerCase().startsWith(lowerPrefix)) {
        push(t.name, t.name, t.type || "表");
      }
    }
    // 推荐关键字
    for (const kw of SQL_KEYWORDS) {
      if (kw.toLowerCase().startsWith(lowerPrefix)) {
        push(kw, kw, "SQL 关键字");
      }
    }
  }

  return items.length > 0 ? { replaceStart, items: items.slice(0, 12) } : null;
}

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
  const tab = getActiveQueryTab(state);
  if (!tab.query && state.queryText) {
    tab.query = state.queryText;
  } else if (!tab.query) {
    tab.query = meta.snippets[0]?.query || "";
  }
  state.queryText = tab.query;

  const effectiveMaskOn = state.maskOverride !== null
    ? state.maskOverride
    : activeConn.maskSensitive !== false;

  const runQuery = async (allowWrite = false) => {
    const q = tab.query.trim();
    if (!q) {
      toast.warning("请输入查询语句");
      return;
    }
    tab.loading = true;
    tab.error = "";
    tab.explainResult = null;
    actions.rerender();

    try {
      const res = await apiRequest<DbQueryResult>("POST", "/api/db/query", {
        connection: activeConn.id,
        database: state.activeDatabase || undefined,
        query: q,
        allowWrite,
        limit: 500,
        source: "ui",
        maskSensitive: effectiveMaskOn,
      });

      if (res.needsConfirmation) {
        tab.loading = false;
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
        tab.error = res.error || "执行失败";
        tab.result = null;
      } else {
        tab.result = res;
        tab.error = "";
        toast.success(`执行成功 · ${res.rowCount ?? 0} 行 (${res.executionMs ?? 0} ms)`);
      }
      void actions.refreshHistory();
    } catch (err) {
      tab.error = (err as Error).message;
      tab.result = null;
    } finally {
      tab.loading = false;
      actions.rerender();
    }
  };

  const runExplain = async () => {
    const q = tab.query.trim();
    if (!q) {
      toast.warning("请先输入要分析的查询语句");
      return;
    }
    tab.loading = true;
    tab.error = "";
    actions.rerender();
    try {
      const res = await apiRequest<DbExplainResult>("POST", "/api/db/explain", {
        connection: activeConn.id,
        database: state.activeDatabase || undefined,
        query: q,
      });
      if (!res.ok) {
        tab.error = res.error || "执行计划分析失败";
        tab.explainResult = null;
      } else {
        tab.explainResult = res;
        tab.error = "";
        if (res.warnings && res.warnings.length > 0) {
          toast.warning(`执行计划发现 ${res.warnings.length} 项性能告警`);
        } else {
          toast.success(`执行计划生成成功 (${res.executionMs ?? 0} ms)`);
        }
      }
    } catch (err) {
      tab.error = (err as Error).message;
      tab.explainResult = null;
    } finally {
      tab.loading = false;
      actions.rerender();
    }
  };

  // 1. 多查询标签条
  const qtabsBar = document.createElement("div");
  qtabsBar.className = "adb-qtabs";

  for (const t of state.queryTabs) {
    const pill = document.createElement("div");
    pill.className = t.id === tab.id ? "adb-qtab is-active" : "adb-qtab";

    const lbl = document.createElement("span");
    lbl.textContent = t.title;
    lbl.title = "双击重命名标签";
    lbl.addEventListener("dblclick", (e) => {
      e.stopPropagation();
      const inp = document.createElement("input");
      inp.type = "text";
      inp.value = t.title;
      inp.style.width = "88px";
      inp.style.border = "1px solid var(--rui-brand-primary)";
      inp.style.borderRadius = "5px";
      inp.style.fontSize = "12px";
      inp.style.padding = "1px 4px";
      lbl.replaceWith(inp);
      inp.focus();
      inp.select();
      const done = () => {
        const nextTitle = inp.value.trim();
        if (nextTitle) t.title = nextTitle;
        actions.rerender();
      };
      inp.addEventListener("keydown", (ke) => {
        if (ke.key === "Enter") done();
        else if (ke.key === "Escape") actions.rerender();
      });
      inp.addEventListener("blur", done);
    });

    pill.appendChild(lbl);

    if (state.queryTabs.length > 1) {
      const closeBtn = document.createElement("button");
      closeBtn.type = "button";
      closeBtn.className = "adb-qtab-close";
      closeBtn.textContent = "×";
      closeBtn.title = "关闭查询标签";
      closeBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        const idx = state.queryTabs.findIndex((item) => item.id === t.id);
        state.queryTabs = state.queryTabs.filter((item) => item.id !== t.id);
        if (state.activeQueryTabId === t.id) {
          const fallback = state.queryTabs[Math.max(0, idx - 1)] || state.queryTabs[0];
          state.activeQueryTabId = fallback.id;
          state.queryText = fallback.query;
        }
        actions.rerender();
      });
      pill.appendChild(closeBtn);
    }

    pill.addEventListener("click", () => {
      if (state.activeQueryTabId !== t.id) {
        state.activeQueryTabId = t.id;
        state.queryText = t.query;
        actions.rerender();
      }
    });
    qtabsBar.appendChild(pill);
  }

  qtabsBar.appendChild(createButton({
    label: "新建查询",
    variant: "ghost",
    size: "sm",
    icon: "plus",
    onClick: () => {
      const next = createQueryTab(`查询 ${state.queryTabs.length + 1}`, "");
      state.queryTabs.push(next);
      state.activeQueryTabId = next.id;
      state.queryText = "";
      actions.rerender();
    },
  }).el);

  // 2. 编辑器卡片（带自动补全弹出框）
  const editorWrap = document.createElement("div");
  editorWrap.className = "adb-console-editor";
  editorWrap.appendChild(qtabsBar);

  const editorBox = document.createElement("div");
  editorBox.className = "adb-editor-box";

  const textarea = createInput({
    textarea: true,
    rows: 5,
    value: tab.query,
    placeholder: `${meta.placeholder}（输入表/列名可自动补全，Ctrl+Space 手动触发，Ctrl+Enter 执行）`,
    className: "adb-sql-textarea",
    onInput: (v) => {
      tab.query = v;
      state.queryText = v;
    },
  });

  const acPopup = document.createElement("div");
  acPopup.className = "adb-autocomplete";
  acPopup.style.display = "none";

  let acState: { replaceStart: number; items: SuggestionItem[]; activeIdx: number } | null = null;

  const hideAc = () => {
    acState = null;
    acPopup.style.display = "none";
    acPopup.innerHTML = "";
  };

  const applySuggestion = (item: SuggestionItem) => {
    const ta = textarea.el as HTMLTextAreaElement;
    if (!acState) return;
    const caret = ta.selectionStart ?? ta.value.length;
    const nextVal = ta.value.slice(0, acState.replaceStart) + item.insert + ta.value.slice(caret);
    const nextCaret = acState.replaceStart + item.insert.length;
    tab.query = nextVal;
    state.queryText = nextVal;
    textarea.setValue(nextVal);
    ta.focus();
    ta.setSelectionRange(nextCaret, nextCaret);
    hideAc();
  };

  const renderAc = () => {
    if (!acState || acState.items.length === 0) {
      hideAc();
      return;
    }
    acPopup.innerHTML = "";
    acState.items.forEach((item, idx) => {
      const row = document.createElement("div");
      row.className = idx === acState!.activeIdx ? "adb-ac-item is-active" : "adb-ac-item";
      const nameEl = document.createElement("span");
      nameEl.className = "adb-ac-name";
      nameEl.textContent = item.label;
      const kindEl = document.createElement("span");
      kindEl.className = "adb-ac-kind";
      kindEl.textContent = item.kind;
      row.append(nameEl, kindEl);
      row.addEventListener("mousedown", (e) => {
        e.preventDefault();
        applySuggestion(item);
      });
      acPopup.appendChild(row);
    });
    acPopup.style.display = "flex";
  };

  const updateAc = () => {
    const ta = textarea.el as HTMLTextAreaElement;
    const caret = ta.selectionStart ?? ta.value.length;
    const found = computeSuggestions(ta.value, caret, state, activeConn);
    if (!found) {
      hideAc();
      return;
    }
    acState = { ...found, activeIdx: 0 };
    renderAc();
  };

  textarea.el.addEventListener("input", () => updateAc());
  textarea.el.addEventListener("blur", () => {
    window.setTimeout(() => hideAc(), 120);
  });
  textarea.el.addEventListener("keydown", (e: Event) => {
    const ke = e as KeyboardEvent;
    if (ke.ctrlKey && ke.code === "Space") {
      ke.preventDefault();
      updateAc();
      return;
    }
    if (acState && acState.items.length > 0) {
      if (ke.key === "ArrowDown") {
        ke.preventDefault();
        acState.activeIdx = (acState.activeIdx + 1) % acState.items.length;
        renderAc();
        return;
      }
      if (ke.key === "ArrowUp") {
        ke.preventDefault();
        acState.activeIdx = (acState.activeIdx - 1 + acState.items.length) % acState.items.length;
        renderAc();
        return;
      }
      if (ke.key === "Tab" || (ke.key === "Enter" && !ke.ctrlKey && !ke.metaKey)) {
        ke.preventDefault();
        applySuggestion(acState.items[acState.activeIdx]);
        return;
      }
      if (ke.key === "Escape") {
        ke.preventDefault();
        hideAc();
        return;
      }
    }
    if ((ke.ctrlKey || ke.metaKey) && ke.key === "Enter") {
      ke.preventDefault();
      hideAc();
      void runQuery(false);
    }
  });

  editorBox.append(textarea.el, acPopup);
  editorWrap.appendChild(editorBox);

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
        tab.query = s.query;
        state.queryText = s.query;
        textarea.setValue(s.query);
      },
    }).el);
  }

  const btnsWrap = document.createElement("div");
  btnsWrap.style.display = "flex";
  btnsWrap.style.alignItems = "center";
  btnsWrap.style.gap = "6px";
  btnsWrap.style.flexWrap = "wrap";

  btnsWrap.appendChild(createBadge({
    label: activeConn.readOnly !== false ? "只读保护中" : "受控可写",
    variant: activeConn.readOnly !== false ? "success" : "warning",
    dotStatus: activeConn.readOnly !== false ? "live" : "warn",
  }).el);

  btnsWrap.appendChild(createButton({
    label: "格式化",
    variant: "secondary",
    size: "sm",
    icon: "sparkles",
    tooltip: activeConn.type === "mongodb" ? "美化 JSON 查询" : "一键格式化 SQL 关键字与缩进",
    onClick: () => {
      const formatted = formatQueryText(tab.query, activeConn.type);
      tab.query = formatted;
      state.queryText = formatted;
      textarea.setValue(formatted);
    },
  }).el);

  if (activeConn.type !== "redis") {
    btnsWrap.appendChild(createButton({
      label: "执行计划",
      variant: "secondary",
      size: "sm",
      icon: "zap",
      loading: tab.loading,
      tooltip: "运行 EXPLAIN 分析索引命中与全表扫描风险",
      onClick: () => void runExplain(),
    }).el);
  }

  btnsWrap.appendChild(createButton({
    label: "清空",
    variant: "ghost",
    size: "sm",
    onClick: () => {
      tab.query = "";
      state.queryText = "";
      textarea.setValue("");
    },
  }).el);

  const runBtn = createButton({
    label: "执行 (Ctrl+Enter)",
    variant: "primary",
    size: "sm",
    icon: "play",
    loading: tab.loading,
    onClick: () => void runQuery(false),
  });
  btnsWrap.appendChild(runBtn.el);

  actionRow.append(snippetsWrap, btnsWrap);
  editorWrap.appendChild(actionRow);

  container.appendChild(createCard({
    title: `${meta.label} 控制台`,
    content: editorWrap,
  }).el);

  // 3. 错误提示
  if (tab.error) {
    container.appendChild(createAlert({
      type: "error",
      title: "查询被拦截或执行出错",
      description: tab.error,
      closable: true,
      onClose: () => { tab.error = ""; },
    }).el);
    return;
  }

  // 4. EXPLAIN 执行计划结果区
  if (tab.explainResult) {
    const exp = tab.explainResult;
    const warns = exp.warnings || [];
    if (warns.length > 0) {
      container.appendChild(createAlert({
        type: "warning",
        title: `慢查询 / 全表扫描风险告警 (${warns.length})`,
        description: warns.join("\n"),
      }).el);
    } else {
      container.appendChild(createAlert({
        type: "success",
        title: "执行计划健康",
        description: `未检测到明显全表扫描或临时排序告警（耗时 ${exp.executionMs ?? 0} ms）。`,
      }).el);
    }

    const planBox = document.createElement("div");
    planBox.className = "adb-grid-box";

    const planHead = document.createElement("div");
    planHead.className = "adb-grid-footer";
    planHead.style.borderTop = "none";
    planHead.style.borderBottom = "1px solid var(--rui-border-hairline)";

    const planInfo = document.createElement("div");
    planInfo.className = "adb-toolbar-group";
    planInfo.appendChild(createBadge({
      label: `EXPLAIN (${exp.dialect || activeConn.type}) · ${exp.executionMs ?? 0} ms`,
      variant: warns.length > 0 ? "warning" : "brand",
    }).el);

    const planActs = document.createElement("div");
    planActs.className = "adb-toolbar-group";
    planActs.appendChild(createButton({
      label: tab.viewMode === "table" ? "查看原始 JSON" : "切回计划表",
      variant: "secondary",
      size: "sm",
      icon: "code-2",
      onClick: () => {
        tab.viewMode = tab.viewMode === "table" ? "json" : "table";
        actions.rerender();
      },
    }).el);
    planActs.appendChild(createButton({
      label: "关闭计划",
      variant: "ghost",
      size: "sm",
      onClick: () => {
        tab.explainResult = null;
        actions.rerender();
      },
    }).el);
    planHead.append(planInfo, planActs);
    planBox.appendChild(planHead);

    const planBody = document.createElement("div");
    planBody.className = "adb-grid-scroll";
    if (tab.viewMode === "json") {
      const pre = document.createElement("pre");
      pre.className = "adb-code-pre";
      pre.style.border = "none";
      pre.style.maxHeight = "none";
      pre.textContent = JSON.stringify(exp.rawPlan ?? exp.rows, null, 2);
      planBody.appendChild(pre);
    } else {
      planBody.appendChild(renderRichDataTable({
        columns: exp.columns || [],
        rows: exp.rows || [],
        sortable: false,
      }));
    }
    planBox.appendChild(planBody);
    container.appendChild(planBox);
    return;
  }

  // 5. 普通查询结果区
  if (!tab.result) {
    container.appendChild(createEmpty({
      icon: "terminal",
      description: "输入语句后点击「执行」或按 Ctrl+Enter 查看结果，也可点击「执行计划」检查索引命中",
    }).el);
    return;
  }

  const res = tab.result;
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
  if (res.maskSensitive && res.maskedColumns && res.maskedColumns.length > 0) {
    infoGroup.appendChild(createBadge({
      label: `已脱敏: ${res.maskedColumns.join(", ")}`,
      variant: "warning",
    }).el);
  }

  const viewActions = document.createElement("div");
  viewActions.className = "adb-toolbar-group";
  viewActions.appendChild(createButton({
    label: tab.viewMode === "table" ? "切到 JSON" : "切到表格",
    variant: "secondary",
    size: "sm",
    icon: tab.viewMode === "table" ? "code-2" : "table",
    onClick: () => {
      tab.viewMode = tab.viewMode === "table" ? "json" : "table";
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
  if (tab.viewMode === "json") {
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
