/**
 * structure.ts — 表结构 / 集合推断模式 / 索引 / DDL 视图
 */
import {
  createAlert,
  createButton,
  createCard,
  createDescriptions,
  createEmpty,
  createSkeleton,
} from "richuff-ui/vanilla";
import type { PanelState } from "../state";
import { copyText, formatBytes, renderRichDataTable } from "../utils";

export function renderStructureView(container: HTMLElement, state: PanelState): void {
  container.innerHTML = "";

  if (state.schemaError || state.previewError) {
    container.appendChild(createAlert({
      type: "error",
      title: "获取结构信息失败",
      description: state.schemaError || state.previewError,
    }).el);
    return;
  }

  if (!state.activeTable || state.activeTable === "*") {
    container.appendChild(createEmpty({
      icon: "layers",
      description: "请在左侧选择具体的数据表、集合或 Redis Key 以查看结构详情",
    }).el);
    return;
  }

  if (state.schemaLoading && !state.schemaInfo) {
    const skelWrap = document.createElement("div");
    skelWrap.style.display = "flex";
    skelWrap.style.flexDirection = "column";
    skelWrap.style.gap = "10px";
    for (let i = 0; i < 5; i++) {
      skelWrap.appendChild(createSkeleton({ height: "24px", width: i === 0 ? "45%" : "100%" }).el);
    }
    const c = createCard({ title: "加载结构中...", content: skelWrap });
    container.appendChild(c.el);
    return;
  }

  const info = state.schemaInfo;
  if (!info) {
    container.appendChild(createEmpty({ icon: "layers", description: "暂无结构信息" }).el);
    return;
  }

  const scroll = document.createElement("div");
  scroll.className = "adb-scroll-pane";

  // 1. 概览 Descriptions
  const stats = info.stats || {};
  const descItems = [
    { label: "对象名称", value: info.table },
    { label: "类型", value: String(info.kind || "table") },
    { label: "估计/总行数", value: stats.rowCount != null ? String(stats.rowCount) : "—" },
    { label: "字段数", value: String(info.columns?.length ?? 0) },
    { label: "索引数", value: String(info.indexes?.length ?? 0) },
  ];
  if (stats.memoryBytes != null) {
    descItems.push({ label: "内存占用", value: formatBytes(Number(stats.memoryBytes)) });
  }
  if (stats.encoding) {
    descItems.push({ label: "内部编码", value: String(stats.encoding) });
  }

  scroll.appendChild(createDescriptions({
    title: "对象概览",
    columns: 3,
    items: descItems,
  }).el);

  // 2. 字段 / 列信息
  const colRows = (info.columns || []).map((c) => ({
    name: c.name,
    type: c.type || "—",
    nullable: c.nullable ? "YES" : "NO",
    key: c.pk ? "PRI" : (c.key || "—"),
    defaultValue: c.defaultValue ?? null,
    extra: [c.extra, c.comment].filter(Boolean).join(" · ") || "—",
  }));

  const colTable = renderRichDataTable({
    columns: [
      { key: "name", title: "字段名", pk: false },
      { key: "type", title: "数据类型" },
      { key: "nullable", title: "允许 NULL" },
      { key: "key", title: "键" },
      { key: "defaultValue", title: "默认值" },
      { key: "extra", title: "备注 / 额外属性" },
    ],
    rows: colRows,
    sortable: false,
    emptyText: "无字段定义",
  });
  scroll.appendChild(createCard({
    title: `字段定义 (${colRows.length})`,
    content: colTable,
  }).el);

  // 3. 索引信息
  if (info.indexes && info.indexes.length > 0) {
    const idxRows = info.indexes.map((idx) => ({
      name: idx.name,
      unique: idx.unique ? "UNIQUE" : "INDEX",
      columns: (idx.columns && idx.columns.length > 0) ? idx.columns.join(", ") : (idx.definition || "—"),
      type: idx.type || "—",
    }));
    const idxTable = renderRichDataTable({
      columns: [
        { key: "name", title: "索引名" },
        { key: "unique", title: "唯一性" },
        { key: "columns", title: "包含列 / 定义" },
        { key: "type", title: "类型" },
      ],
      rows: idxRows,
      sortable: false,
    });
    scroll.appendChild(createCard({
      title: `索引 (${idxRows.length})`,
      content: idxTable,
    }).el);
  }

  // 4. DDL / 创建语句
  if (info.ddl) {
    const pre = document.createElement("pre");
    pre.className = "adb-code-pre";
    pre.textContent = info.ddl;
    const copyBtn = createButton({
      label: "复制 DDL",
      variant: "soft",
      size: "sm",
      icon: "code-2",
      onClick: () => void copyText(info.ddl || "", "DDL"),
    });
    scroll.appendChild(createCard({
      title: "DDL / 定义",
      headerExtra: copyBtn.el,
      content: pre,
    }).el);
  }

  container.appendChild(scroll);
}
