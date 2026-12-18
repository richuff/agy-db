/**
 * utils.ts — 通用格式化、导出、表格增强与 Richuff UI 辅助组件
 */
import {
  createButton,
  createDrawer,
  createIcon,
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

function downloadBlob(filename: string, content: string, mime: string): void {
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
  sortBy?: string;
  sortDir?: "" | "asc" | "desc";
  sortable?: boolean;
  onSortChange?: (next: { key: string; dir: "" | "asc" | "desc" }) => void;
  onColumnClick?: (colKey: string) => void;
  columnTooltip?: string;
  onRowClick?: (row: Record<string, unknown>, index: number) => void;
  emptyText?: string;
}): HTMLElement {
  const tableCols = opts.columns.map((c) => ({
    key: c.key,
    title: c.pk ? `${c.title} (PK)` : c.title,
    sortable: opts.sortable !== false && c.sortable !== false,
  }));

  const normalizedRows = opts.rows.map((r) => {
    const out: Record<string, string | number | boolean | null | undefined> = {};
    for (const c of opts.columns) {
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

  // 增强表头：点击字段名快速插入 WHERE，保留右侧排序箭头独立排序
  if (opts.onColumnClick) {
    const ths = tableInst.el.querySelectorAll("thead th");
    ths.forEach((th, colIdx) => {
      const col = opts.columns[colIdx];
      if (!col) return;
      const lbl = th.querySelector(".th-label") as HTMLElement | null;
      if (!lbl) return;
      lbl.dataset.colInsert = "true";
      lbl.setAttribute("data-tooltip", opts.columnTooltip || "点击将该字段填入 WHERE 条件");
      lbl.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        opts.onColumnClick!(col.key);
      });
    });
  }

  // 增强单元格渲染：NULL 徽标与行点击详情抽屉
  const trs = tableInst.el.querySelectorAll("tbody tr");
  trs.forEach((tr, rowIdx) => {
    if (opts.rows.length === 0) return;
    const rawRow = opts.rows[rowIdx];
    const tds = tr.querySelectorAll("td");
    opts.columns.forEach((col, colIdx) => {
      const td = tds[colIdx];
      if (!td) return;
      const rawVal = rawRow?.[col.key];
      if (rawVal === null || rawVal === undefined) {
        td.innerHTML = "";
        const chip = document.createElement("span");
        chip.className = "adb-null-chip";
        chip.textContent = "NULL";
        td.appendChild(chip);
      } else {
        const displayStr = formatCellText(rawVal);
        if (displayStr.length > 48) {
          td.setAttribute("data-tooltip", displayStr.slice(0, 320) + (displayStr.length > 320 ? "…" : ""));
        }
      }
    });
    if (opts.onRowClick && rawRow) {
      tr.addEventListener("click", () => opts.onRowClick!(rawRow, rowIdx));
    }
  });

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
  columns: Array<{ key: string; title: string; type?: string }>;
}): void {
  const wrap = document.createElement("div");
  wrap.style.display = "flex";
  wrap.style.flexDirection = "column";
  wrap.style.gap = "12px";

  const jsonStr = JSON.stringify(opts.row, null, 2);

  const list = document.createElement("div");
  list.style.display = "flex";
  list.style.flexDirection = "column";
  list.style.gap = "8px";

  const keys = opts.columns.length > 0 ? opts.columns.map((c) => c.key) : Object.keys(opts.row);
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
    lbl.textContent = k;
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

  const footer = document.createElement("div");
  footer.style.display = "flex";
  footer.style.gap = "8px";
  const copyJsonBtn = createButton({
    label: "复制完整 JSON",
    variant: "primary",
    size: "sm",
    icon: "code-2",
    onClick: () => void copyText(jsonStr, "完整 JSON"),
  });
  footer.appendChild(copyJsonBtn.el);

  const drawer = createDrawer({
    title: opts.title,
    placement: "right",
    content: wrap,
    footer,
  });
  drawer.open();
}
