/**
 * utils.ts — 通用格式化、导出、表格增强与 Richuff UI 辅助组件
 */
import {
  createAlert,
  createButton,
  createCheckbox,
  createDrawer,
  createIcon,
  createInput,
  createTable,
  toast,
} from "richuff-ui/vanilla";
import type { BadgeVariant } from "richuff-ui";
import type { DbDriverType } from "./api";

export interface DriverMeta {
  label: string;
  shortLabel: string;
  defaultPort: number;
  badgeVariant: BadgeVariant;
  placeholder: string;
  snippets: Array<{ label: string; query: string }>;
}

export const DRIVER_META: Record<DbDriverType, DriverMeta> = {
  sqlite: {
    label: "SQLite",
    shortLabel: "SQLite",
    defaultPort: 0,
    badgeVariant: "brand",
    placeholder: "SELECT * FROM sqlite_master WHERE type IN ('table','view');",
    snippets: [
      { label: "表清单", query: "SELECT name, type, sql FROM sqlite_master WHERE type IN ('table','view') ORDER BY name;" },
      { label: "完整性检查", query: "PRAGMA quick_check;" },
      { label: "数据库列表", query: "PRAGMA database_list;" },
    ],
  },
  mysql: {
    label: "MySQL / MariaDB",
    shortLabel: "MySQL",
    defaultPort: 3306,
    badgeVariant: "info" as unknown as BadgeVariant,
    placeholder: "SHOW TABLES;",
    snippets: [
      { label: "当前版本", query: "SELECT VERSION() AS version, DATABASE() AS current_db;" },
      { label: "全部表", query: "SHOW FULL TABLES;" },
      { label: "进程列表", query: "SHOW PROCESSLIST;" },
    ],
  },
  postgres: {
    label: "PostgreSQL",
    shortLabel: "PG",
    defaultPort: 5432,
    badgeVariant: "success",
    placeholder: "SELECT table_schema, table_name FROM information_schema.tables WHERE table_schema NOT IN ('pg_catalog','information_schema') LIMIT 50;",
    snippets: [
      { label: "版本与库", query: "SELECT version(), current_database(), current_schema();" },
      { label: "表统计", query: "SELECT schemaname, relname, n_live_tup FROM pg_stat_user_tables ORDER BY n_live_tup DESC LIMIT 50;" },
      { label: "库大小", query: "SELECT datname, pg_size_pretty(pg_database_size(datname)) AS size FROM pg_database WHERE datistemplate = false;" },
    ],
  },
  mongodb: {
    label: "MongoDB",
    shortLabel: "Mongo",
    defaultPort: 27017,
    badgeVariant: "warning",
    placeholder: '{\n  "collection": "users",\n  "op": "find",\n  "filter": {},\n  "sort": { "_id": -1 },\n  "limit": 50\n}',
    snippets: [
      { label: "集合清单", query: '{\n  "op": "listCollections"\n}' },
      { label: "Find 查询", query: '{\n  "collection": "users",\n  "op": "find",\n  "filter": {},\n  "limit": 20\n}' },
      { label: "Aggregate 统计", query: '{\n  "collection": "users",\n  "op": "aggregate",\n  "pipeline": [{ "$limit": 20 }]\n}' },
      { label: "Count 计数", query: '{\n  "collection": "users",\n  "op": "count",\n  "filter": {}\n}' },
    ],
  },
  redis: {
    label: "Redis",
    shortLabel: "Redis",
    defaultPort: 6379,
    badgeVariant: "danger",
    placeholder: "SCAN 0 MATCH * COUNT 50",
    snippets: [
      { label: "DBSIZE", query: "DBSIZE" },
      { label: "SCAN 50", query: "SCAN 0 MATCH * COUNT 50" },
      { label: "INFO keyspace", query: "INFO keyspace" },
      { label: "INFO server", query: "INFO server" },
    ],
  },
};

export function getDriverBadgeVariant(type: DbDriverType): BadgeVariant {
  if (type === "mysql") return "brand";
  return DRIVER_META[type]?.badgeVariant || "neutral";
}

export function formatBytes(bytes?: number | null): string {
  if (bytes === null || bytes === undefined || !Number.isFinite(Number(bytes))) return "—";
  const b = Number(bytes);
  if (b < 1024) return `${b} B`;
  if (b < 1024 * 1024) return `${(b / 1024).toFixed(1)} KB`;
  if (b < 1024 * 1024 * 1024) return `${(b / (1024 * 1024)).toFixed(2)} MB`;
  return `${(b / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}

export function formatTime(ts?: number): string {
  if (!ts) return "";
  try {
    return new Date(ts).toLocaleString("zh-CN", { hour12: false });
  } catch {
    return String(ts);
  }
}

export async function copyText(text: string, label = "内容"): Promise<void> {
  try {
    await navigator.clipboard.writeText(text);
    toast.success(`已复制${label}`);
  } catch {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.left = "-9999px";
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
      toast.success(`已复制${label}`);
    } catch {
      toast.error("复制失败，请检查剪贴板权限");
    } finally {
      ta.remove();
    }
  }
}

export function downloadBlob(filename: string, content: string, mime: string): void {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function exportRowsAsJson(filename: string, rows: Array<Record<string, unknown>>): void {
  downloadBlob(filename, JSON.stringify(rows, null, 2), "application/json;charset=utf-8");
  toast.success(`已导出 ${rows.length} 条记录 (JSON)`);
}

export function exportRowsAsCsv(
  filename: string,
  columns: Array<{ key: string; title: string }>,
  rows: Array<Record<string, unknown>>,
): void {
  const escCsv = (val: unknown) => {
    if (val === null || val === undefined) return "";
    const str = typeof val === "object" ? JSON.stringify(val) : String(val);
    if (/[",\r\n]/.test(str)) return `"${str.replace(/"/g, '""')}"`;
    return str;
  };
  const header = columns.map((c) => escCsv(c.title || c.key)).join(",");
  const body = rows.map((r) => columns.map((c) => escCsv(r[c.key])).join(",")).join("\n");
  downloadBlob(filename, "\uFEFF" + header + "\n" + body, "text/csv;charset=utf-8");
  toast.success(`已导出 ${rows.length} 条记录 (CSV)`);
}

export function formatCellText(val: unknown): string {
  if (val === null || val === undefined) return "";
  if (typeof val === "object") {
    try { return JSON.stringify(val); }
    catch { return String(val); }
  }
  return String(val);
}

export function renderRichDataTable(opts: {
  columns: Array<{ key: string; title: string; type?: string; pk?: boolean; sortable?: boolean }>;
  rows: Array<Record<string, unknown>>;
  visibleColumns?: string[];
  columnWidths?: Record<string, number>;
  onColumnResize?: (colKey: string, widthPx: number) => void;
  stickyFirstCol?: boolean;
  selectable?: boolean;
  selectedIndices?: Set<number>;
  onSelectionChange?: (next: Set<number>) => void;
  editable?: boolean;
  onCellSave?: (row: Record<string, unknown>, rowIdx: number, colKey: string, nextVal: unknown) => Promise<void>;
  rowActions?: (row: Record<string, unknown>, rowIdx: number) => HTMLElement | null;
  sortBy?: string;
  sortDir?: "" | "asc" | "desc";
  sortable?: boolean;
  onSortChange?: (next: { key: string; dir: "" | "asc" | "desc" }) => void;
  onColumnClick?: (colKey: string) => void;
  columnTooltip?: string;
  onRowClick?: (row: Record<string, unknown>, index: number) => void;
  emptyText?: string;
}): HTMLElement {
  const activeCols = opts.visibleColumns && opts.visibleColumns.length > 0
    ? opts.columns.filter((c) => opts.visibleColumns!.includes(c.key))
    : opts.columns;
  const displayCols = activeCols.length > 0 ? activeCols : opts.columns;

  const tableCols = displayCols.map((c) => ({
    key: c.key,
    title: c.pk ? `${c.title} (PK)` : c.title,
    sortable: opts.sortable !== false && c.sortable !== false,
  }));

  const normalizedRows = opts.rows.map((r) => {
    const out: Record<string, string | number | boolean | null | undefined> = {};
    for (const c of displayCols) {
      const v = r[c.key];
      if (v === null || v === undefined) out[c.key] = null;
      else if (typeof v === "object") out[c.key] = formatCellText(v);
      else out[c.key] = v as string | number | boolean;
    }
    return out;
  });

  const tableInst = createTable({
    columns: tableCols,
    data: normalizedRows,
    striped: true,
    emptyText: opts.emptyText || "暂无数据",
    sortState: opts.onSortChange ? { key: opts.sortBy || "", dir: opts.sortDir || "" } : undefined,
    onSortChange: opts.onSortChange,
  });

  const theadRow = tableInst.el.querySelector("thead tr");
  const tbodyRows = Array.from(tableInst.el.querySelectorAll("tbody tr"));
  const dataThs = Array.from(tableInst.el.querySelectorAll<HTMLTableCellElement>("thead th"));

  // 1. 表头增强：点击插入 WHERE、应用已保存列宽、列宽拖拽手柄
  dataThs.forEach((th, colIdx) => {
    const col = displayCols[colIdx];
    if (!col) return;

    const savedW = opts.columnWidths?.[col.key];
    if (savedW && savedW >= 60) {
      th.style.width = `${savedW}px`;
      th.style.minWidth = `${savedW}px`;
    }

    if (opts.onColumnClick) {
      const lbl = th.querySelector(".th-label") as HTMLElement | null;
      if (lbl) {
        lbl.dataset.colInsert = "true";
        lbl.setAttribute("data-tooltip", opts.columnTooltip || "点击将该字段填入 WHERE 条件");
        lbl.addEventListener("click", (e) => {
          e.preventDefault();
          e.stopPropagation();
          opts.onColumnClick!(col.key);
        });
      }
    }

    if (opts.onColumnResize) {
      const resizer = document.createElement("span");
      resizer.className = "adb-col-resizer";
      resizer.title = "拖拽调整列宽";
      resizer.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
      });
      resizer.addEventListener("mousedown", (e) => {
        e.preventDefault();
        e.stopPropagation();
        const startX = e.clientX;
        const startW = Math.max(60, Math.round(th.getBoundingClientRect().width));
        resizer.classList.add("is-resizing");
        let lastW = startW;

        const onMove = (me: MouseEvent) => {
          lastW = Math.max(60, Math.min(720, Math.round(startW + (me.clientX - startX))));
          th.style.width = `${lastW}px`;
          th.style.minWidth = `${lastW}px`;
        };
        const onUp = () => {
          resizer.classList.remove("is-resizing");
          window.removeEventListener("mousemove", onMove);
          window.removeEventListener("mouseup", onUp);
          opts.onColumnResize!(col.key, lastW);
        };
        window.addEventListener("mousemove", onMove);
        window.addEventListener("mouseup", onUp);
      });
      th.appendChild(resizer);
    }

    if (opts.stickyFirstCol && colIdx === 0) {
      th.classList.add(opts.selectable ? "adb-sticky-col-2" : "adb-sticky-col");
    }
  });

  // 2. 增强单元格渲染：NULL 徽标、列宽、双击行内编辑、行点击详情抽屉
  let clickTimer: number | null = null;
  tbodyRows.forEach((tr, rowIdx) => {
    if (opts.rows.length === 0) return;
    const rawRow = opts.rows[rowIdx];
    const tds = Array.from(tr.querySelectorAll<HTMLTableCellElement>("td"));
    displayCols.forEach((col, colIdx) => {
      const td = tds[colIdx];
      if (!td) return;
      const savedW = opts.columnWidths?.[col.key];
      if (savedW && savedW >= 60) {
        td.style.maxWidth = `${savedW}px`;
      }
      if (opts.stickyFirstCol && colIdx === 0) {
        td.classList.add(opts.selectable ? "adb-sticky-col-2" : "adb-sticky-col");
      }

      const rawVal = rawRow?.[col.key];
      const renderCellStatic = (val: unknown) => {
        td.innerHTML = "";
        if (val === null || val === undefined) {
          const chip = document.createElement("span");
          chip.className = "adb-null-chip";
          chip.textContent = "NULL";
          td.appendChild(chip);
          td.removeAttribute("data-tooltip");
        } else {
          const displayStr = formatCellText(val);
          td.textContent = displayStr;
          if (displayStr.length > 48) {
            td.setAttribute("data-tooltip", displayStr.slice(0, 320) + (displayStr.length > 320 ? "…" : ""));
          } else {
            td.removeAttribute("data-tooltip");
          }
        }
      };

      if (rawVal === null || rawVal === undefined) {
        renderCellStatic(null);
      } else {
        const displayStr = formatCellText(rawVal);
        if (displayStr.length > 48) {
          td.setAttribute("data-tooltip", displayStr.slice(0, 320) + (displayStr.length > 320 ? "…" : ""));
        }
      }

      if (opts.editable && opts.onCellSave && rawRow) {
        td.classList.add("adb-cell-editable");
        td.addEventListener("dblclick", (e) => {
          e.preventDefault();
          e.stopPropagation();
          if (clickTimer !== null) {
            window.clearTimeout(clickTimer);
            clickTimer = null;
          }
          if (td.querySelector("input.adb-inline-input")) return;
          const origVal = rawRow[col.key];
          const origText = origVal === null || origVal === undefined ? "" : formatCellText(origVal);

          const inp = document.createElement("input");
          inp.type = "text";
          inp.className = "adb-inline-input";
          inp.value = origText;
          inp.placeholder = "输入新值 (输入 NULL 置空)";
          td.innerHTML = "";
          td.appendChild(inp);
          inp.focus();
          inp.select();

          let settled = false;
          const restore = () => {
            if (settled) return;
            settled = true;
            renderCellStatic(origVal);
          };

          const commit = async () => {
            if (settled) return;
            const rawNext = inp.value;
            if (rawNext === origText && origVal !== null && origVal !== undefined) {
              restore();
              return;
            }
            settled = true;
            let coerced: unknown = rawNext;
            if (rawNext === "NULL") {
              coerced = null;
            } else if (typeof origVal === "number" && rawNext.trim() !== "" && Number.isFinite(Number(rawNext))) {
              coerced = Number(rawNext);
            } else if (typeof origVal === "boolean" && (rawNext === "true" || rawNext === "false")) {
              coerced = rawNext === "true";
            } else if (origVal !== null && typeof origVal === "object") {
              try { coerced = JSON.parse(rawNext); } catch { coerced = rawNext; }
            }
            inp.disabled = true;
            try {
              await opts.onCellSave!(rawRow, rowIdx, col.key, coerced);
            } catch (err) {
              toast.error((err as Error).message || "更新失败");
              renderCellStatic(origVal);
            }
          };

          inp.addEventListener("click", (ce) => ce.stopPropagation());
          inp.addEventListener("dblclick", (ce) => ce.stopPropagation());
          inp.addEventListener("keydown", (ke) => {
            if (ke.key === "Enter") {
              ke.preventDefault();
              void commit();
            } else if (ke.key === "Escape") {
              ke.preventDefault();
              restore();
            }
          });
          inp.addEventListener("blur", () => {
            if (!settled) restore();
          });
        });
      }
    });

    if (opts.onRowClick && rawRow) {
      tr.addEventListener("click", (e) => {
        if ((e.target as HTMLElement)?.closest("input, button, .adb-check-col, .adb-row-actions-col")) return;
        if (opts.editable) {
          if (clickTimer !== null) window.clearTimeout(clickTimer);
          clickTimer = window.setTimeout(() => {
            clickTimer = null;
            opts.onRowClick!(rawRow, rowIdx);
          }, 190);
        } else {
          opts.onRowClick!(rawRow, rowIdx);
        }
      });
    }
  });

  // 3. 多选勾选列（前置）
  if (opts.selectable && theadRow) {
    const selected = opts.selectedIndices || new Set<number>();
    const checkTh = document.createElement("th");
    checkTh.className = opts.stickyFirstCol ? "adb-check-col adb-sticky-col" : "adb-check-col";
    const allCb = document.createElement("input");
    allCb.type = "checkbox";
    allCb.title = "全选当前页";
    allCb.checked = opts.rows.length > 0 && selected.size === opts.rows.length;
    allCb.indeterminate = selected.size > 0 && selected.size < opts.rows.length;
    allCb.addEventListener("click", (e) => e.stopPropagation());
    allCb.addEventListener("change", () => {
      const next = new Set<number>();
      if (allCb.checked) {
        for (let i = 0; i < opts.rows.length; i++) next.add(i);
      }
      opts.onSelectionChange?.(next);
    });
    checkTh.appendChild(allCb);
    theadRow.insertBefore(checkTh, theadRow.firstChild);

    if (opts.rows.length === 0) {
      const emptyTd = tableInst.el.querySelector("tbody td[colspan]") as HTMLTableCellElement | null;
      if (emptyTd) emptyTd.colSpan = emptyTd.colSpan + 1;
    } else {
      tbodyRows.forEach((tr, rowIdx) => {
        const td = document.createElement("td");
        td.className = opts.stickyFirstCol ? "adb-check-col adb-sticky-col" : "adb-check-col";
        const cb = document.createElement("input");
        cb.type = "checkbox";
        cb.checked = selected.has(rowIdx);
        cb.addEventListener("click", (e) => e.stopPropagation());
        cb.addEventListener("change", () => {
          const next = new Set(selected);
          if (cb.checked) next.add(rowIdx);
          else next.delete(rowIdx);
          opts.onSelectionChange?.(next);
        });
        td.appendChild(cb);
        tr.insertBefore(td, tr.firstChild);
      });
    }
  }

  // 4. 行末操作列（如 Redis 单项删除）
  if (opts.rowActions && theadRow) {
    const actTh = document.createElement("th");
    actTh.className = "adb-row-actions-col";
    actTh.textContent = "操作";
    theadRow.appendChild(actTh);
    if (opts.rows.length === 0) {
      const emptyTd = tableInst.el.querySelector("tbody td[colspan]") as HTMLTableCellElement | null;
      if (emptyTd) emptyTd.colSpan = emptyTd.colSpan + 1;
    } else {
      tbodyRows.forEach((tr, rowIdx) => {
        const td = document.createElement("td");
        td.className = "adb-row-actions-col";
        td.addEventListener("click", (e) => e.stopPropagation());
        const content = opts.rowActions!(opts.rows[rowIdx], rowIdx);
        if (content) td.appendChild(content);
        tr.appendChild(td);
      });
    }
  }

  return tableInst.el;
}

export function createSmartPagination(opts: {
  page: number;
  pageSize: number;
  total: number;
  onChange: (nextPage: number) => void;
}): HTMLDivElement {
  const totalPages = Math.max(1, Math.ceil(opts.total / Math.max(1, opts.pageSize)));
  const page = Math.max(1, Math.min(totalPages, opts.page));

  const root = document.createElement("div");
  root.className = "rui-pagination";

  const makeBtn = (label: string | Node, targetPage: number, disabled: boolean, active = false) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = active ? "rui-pagination__btn is-active" : "rui-pagination__btn";
    btn.disabled = disabled;
    if (typeof label === "string") btn.textContent = label;
    else btn.appendChild(label);
    if (!disabled && !active) {
      btn.addEventListener("click", () => opts.onChange(targetPage));
    }
    return btn;
  };

  root.appendChild(makeBtn(createIcon("chevron-left", { size: 14 }), page - 1, page <= 1));

  const pages: Array<number | "..."> = [];
  if (totalPages <= 7) {
    for (let i = 1; i <= totalPages; i++) pages.push(i);
  } else {
    pages.push(1);
    if (page > 3) pages.push("...");
    const start = Math.max(2, page - 1);
    const end = Math.min(totalPages - 1, page + 1);
    for (let i = start; i <= end; i++) pages.push(i);
    if (page < totalPages - 2) pages.push("...");
    pages.push(totalPages);
  }

  for (const p of pages) {
    if (p === "...") {
      const span = document.createElement("span");
      span.className = "rui-pagination__info";
      span.style.margin = "0 4px";
      span.textContent = "…";
      root.appendChild(span);
    } else {
      root.appendChild(makeBtn(String(p), p, false, p === page));
    }
  }

  root.appendChild(makeBtn(createIcon("chevron-right", { size: 14 }), page + 1, page >= totalPages));

  const info = document.createElement("span");
  info.className = "rui-pagination__info";
  info.textContent = `第 ${page} / ${totalPages} 页 · 共 ${opts.total} 条`;
  root.appendChild(info);

  return root;
}

export function openRowDetailDrawer(opts: {
  title: string;
  row: Record<string, unknown>;
  columns: Array<{ key: string; title: string; type?: string; pk?: boolean }>;
  editable?: boolean;
  isMongo?: boolean;
  maskedColumns?: string[];
  onSave?: (changes: Record<string, unknown>) => Promise<void>;
}): void {
  const wrap = document.createElement("div");
  wrap.className = "adb-portal-scope";
  wrap.style.display = "flex";
  wrap.style.flexDirection = "column";
  wrap.style.gap = "12px";

  const footer = document.createElement("div");
  footer.style.display = "flex";
  footer.style.gap = "8px";

  let editMode = false;
  const maskedSet = new Set(opts.maskedColumns || []);
  const keys = opts.columns.length > 0 ? opts.columns.map((c) => c.key) : Object.keys(opts.row);
  const jsonStr = JSON.stringify(opts.row, null, 2);

  const renderDrawerBody = () => {
    wrap.innerHTML = "";
    footer.innerHTML = "";

    if (!editMode) {
      const list = document.createElement("div");
      list.style.display = "flex";
      list.style.flexDirection = "column";
      list.style.gap = "8px";

      for (const k of keys) {
        const val = opts.row[k];
        const colMeta = opts.columns.find((c) => c.key === k);

        const card = document.createElement("div");
        card.style.padding = "10px 12px";
        card.style.borderRadius = "12px";
        card.style.background = "#f8fafc";
        card.style.border = "1px solid var(--rui-border-hairline)";

        const head = document.createElement("div");
        head.style.display = "flex";
        head.style.alignItems = "center";
        head.style.justifyContent = "space-between";
        head.style.marginBottom = "6px";

        const labelWrap = document.createElement("div");
        labelWrap.style.display = "flex";
        labelWrap.style.alignItems = "center";
        labelWrap.style.gap = "6px";
        const lbl = document.createElement("strong");
        lbl.style.fontSize = "12.5px";
        lbl.textContent = k + (colMeta?.pk ? " (PK)" : "");
        labelWrap.appendChild(lbl);
        if (colMeta?.type) {
          const tp = document.createElement("span");
          tp.style.fontSize = "11px";
          tp.style.color = "var(--rui-text-muted)";
          tp.style.fontFamily = "var(--rui-font-mono)";
          tp.textContent = colMeta.type;
          labelWrap.appendChild(tp);
        }

        const cpBtn = createButton({
          label: "复制",
          variant: "ghost",
          size: "sm",
          onClick: () => void copyText(val === null || val === undefined ? "NULL" : (typeof val === "object" ? JSON.stringify(val, null, 2) : String(val)), k),
        });
        head.append(labelWrap, cpBtn.el);

        const valBox = document.createElement("pre");
        valBox.className = "adb-code-pre";
        valBox.style.background = "#ffffff";
        valBox.style.maxHeight = "180px";
        valBox.textContent = val === null || val === undefined
          ? "NULL"
          : typeof val === "object"
            ? JSON.stringify(val, null, 2)
            : String(val);
        if (val === null || val === undefined) {
          valBox.style.color = "#94a3b8";
          valBox.style.fontStyle = "italic";
        }

        card.append(head, valBox);
        list.appendChild(card);
      }

      wrap.appendChild(list);

      footer.appendChild(createButton({
        label: "复制完整 JSON",
        variant: "secondary",
        size: "sm",
        icon: "code-2",
        onClick: () => void copyText(jsonStr, "完整 JSON"),
      }).el);

      if (opts.editable && opts.onSave) {
        footer.appendChild(createButton({
          label: "编辑此行",
          variant: "primary",
          size: "sm",
          icon: "pencil",
          onClick: () => {
            editMode = true;
            renderDrawerBody();
          },
        }).el);
      }
      return;
    }

    // 编辑模式
    const statusBox = document.createElement("div");
    wrap.appendChild(statusBox);

    if (opts.isMongo) {
      const clone: Record<string, unknown> = { ...opts.row };
      delete clone._id;
      let docText = JSON.stringify(clone, null, 2);
      const hint = document.createElement("div");
      hint.style.fontSize = "12px";
      hint.style.color = "var(--rui-text-muted)";
      hint.textContent = `编辑文档字段（_id: ${String(opts.row._id ?? "")} 不可变）：`;
      const editor = createInput({
        textarea: true,
        rows: 14,
        value: docText,
        className: "adb-sql-textarea",
        onInput: (v) => { docText = v; },
      });
      wrap.append(hint, editor.el);

      const cancelBtn = createButton({
        label: "取消",
        variant: "secondary",
        size: "sm",
        onClick: () => { editMode = false; renderDrawerBody(); },
      });
      const saveBtn = createButton({
        label: "保存文档",
        variant: "primary",
        size: "sm",
        icon: "check",
        onClick: async () => {
          let parsed: unknown;
          try {
            parsed = JSON.parse(docText);
          } catch (e) {
            statusBox.innerHTML = "";
            statusBox.appendChild(createAlert({ type: "error", title: "JSON 格式错误", description: (e as Error).message }).el);
            return;
          }
          if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
            statusBox.innerHTML = "";
            statusBox.appendChild(createAlert({ type: "error", title: "文档必须是 JSON 对象" }).el);
            return;
          }
          saveBtn.setLoading(true, "保存中...");
          try {
            await opts.onSave!(parsed as Record<string, unknown>);
            drawer.close();
          } catch (err) {
            statusBox.innerHTML = "";
            statusBox.appendChild(createAlert({ type: "error", title: "保存失败", description: (err as Error).message }).el);
          } finally {
            saveBtn.setLoading(false, "保存文档");
          }
        },
      });
      footer.append(cancelBtn.el, saveBtn.el);
      return;
    }

    if (maskedSet.size > 0) {
      wrap.appendChild(createAlert({
        type: "warning",
        title: "已跳过脱敏字段编辑",
        description: `当前开启了敏感字段脱敏（${[...maskedSet].join(", ")}）。如需修改这些字段，请先在工具栏关闭「脱敏」。`,
      }).el);
    }

    const fieldControllers: Array<{
      key: string;
      origVal: unknown;
      getVal: () => { changed: boolean; value: unknown };
    }> = [];

    const list = document.createElement("div");
    list.style.display = "flex";
    list.style.flexDirection = "column";
    list.style.gap = "10px";

    for (const k of keys) {
      const origVal = opts.row[k];
      const colMeta = opts.columns.find((c) => c.key === k);
      const isMasked = maskedSet.has(k);

      const card = document.createElement("div");
      card.style.padding = "10px 12px";
      card.style.borderRadius = "12px";
      card.style.background = "#f8fafc";
      card.style.border = "1px solid var(--rui-border-hairline)";
      card.style.display = "flex";
      card.style.flexDirection = "column";
      card.style.gap = "6px";

      const head = document.createElement("div");
      head.style.display = "flex";
      head.style.alignItems = "center";
      head.style.justifyContent = "space-between";
      const lbl = document.createElement("strong");
      lbl.style.fontSize = "12.5px";
      lbl.textContent = k + (colMeta?.pk ? " (PK)" : "") + (isMasked ? " · 已脱敏" : "");
      head.appendChild(lbl);

      let isNull = origVal === null || origVal === undefined;
      const origText = isNull ? "" : formatCellText(origVal);
      let currentText = origText;

      const nullCb = createCheckbox({
        checked: isNull,
        label: "NULL",
        disabled: isMasked,
        onChange: (checked) => {
          isNull = checked;
        },
      });
      head.appendChild(nullCb.el);

      const isLong = origText.length > 80 || origText.includes("\n");
      const inp = createInput({
        textarea: isLong,
        rows: isLong ? 3 : undefined,
        value: currentText,
        disabled: isMasked,
        placeholder: isMasked ? "脱敏保护中（不可直接覆盖）" : "输入字段值",
        onInput: (v) => {
          currentText = v;
          if (v !== "" && isNull) {
            isNull = false;
            nullCb.setChecked(false);
          }
        },
      });

      card.append(head, inp.el);
      list.appendChild(card);

      if (!isMasked) {
        fieldControllers.push({
          key: k,
          origVal,
          getVal: () => {
            if (isNull) {
              return { changed: origVal !== null && origVal !== undefined, value: null };
            }
            if (currentText === origText && origVal !== null && origVal !== undefined) {
              return { changed: false, value: origVal };
            }
            let coerced: unknown = currentText;
            if (typeof origVal === "number" && currentText.trim() !== "" && Number.isFinite(Number(currentText))) {
              coerced = Number(currentText);
            } else if (typeof origVal === "boolean" && (currentText === "true" || currentText === "false")) {
              coerced = currentText === "true";
            } else if (origVal !== null && typeof origVal === "object") {
              try { coerced = JSON.parse(currentText); } catch { coerced = currentText; }
            }
            return { changed: true, value: coerced };
          },
        });
      }
    }

    wrap.appendChild(list);

    const cancelBtn = createButton({
      label: "取消",
      variant: "secondary",
      size: "sm",
      onClick: () => { editMode = false; renderDrawerBody(); },
    });
    const saveBtn = createButton({
      label: "保存修改",
      variant: "primary",
      size: "sm",
      icon: "check",
      onClick: async () => {
        const changes: Record<string, unknown> = {};
        for (const fc of fieldControllers) {
          const r = fc.getVal();
          if (r.changed) changes[fc.key] = r.value;
        }
        if (Object.keys(changes).length === 0) {
          toast.info("未检测到字段修改");
          editMode = false;
          renderDrawerBody();
          return;
        }
        saveBtn.setLoading(true, "保存中...");
        try {
          await opts.onSave!(changes);
          drawer.close();
        } catch (err) {
          statusBox.innerHTML = "";
          statusBox.appendChild(createAlert({ type: "error", title: "更新失败", description: (err as Error).message }).el);
        } finally {
          saveBtn.setLoading(false, "保存修改");
        }
      },
    });
    footer.append(cancelBtn.el, saveBtn.el);
  };

  const drawer = createDrawer({
    title: opts.title,
    placement: "right",
    content: wrap,
    footer,
  });
  renderDrawerBody();
  drawer.open();
}
