/**
 * structure.ts — 表结构 / 集合推断模式 / 索引 / DDL 视图 + 可视化改表字段与类型（ALTER TABLE）
 */
import {
  createAlert,
  createButton,
  createCard,
  createCheckbox,
  createDescriptions,
  createEmpty,
  createInput,
  createModal,
  createPopconfirm,
  createSkeleton,
  toast,
} from "richuff-ui/vanilla";
import { apiRequest, type DbColumnMeta, type DbConnection, type DbDriverType } from "../api";
import type { PanelState } from "../state";
import { copyText, formatBytes, renderRichDataTable } from "../utils";

const TYPE_PRESETS: Record<"sqlite" | "mysql" | "postgres", string[]> = {
  sqlite: ["TEXT", "INTEGER", "REAL", "BLOB", "NUMERIC", "DATETIME", "BOOLEAN"],
  mysql: ["VARCHAR(255)", "INT", "BIGINT", "TEXT", "DECIMAL(10,2)", "TINYINT(1)", "DATETIME", "TIMESTAMP", "JSON"],
  postgres: ["VARCHAR(255)", "TEXT", "INTEGER", "BIGINT", "NUMERIC(10,2)", "BOOLEAN", "TIMESTAMPTZ", "JSONB", "UUID"],
};

function quotePreviewIdent(name: string, driver: DbDriverType): string {
  if (driver === "mysql") return `\`${name.replace(/`/g, "``")}\``;
  return `"${name.replace(/"/g, '""')}"`;
}

function buildSqlPreview(opts: {
  driver: DbDriverType;
  table: string;
  mode: "add" | "modify";
  origName?: string;
  colName: string;
  colType: string;
  nullable: boolean;
  hasDefault: boolean;
  defaultVal: string;
  comment: string;
}): string {
  const qt = quotePreviewIdent(opts.table, opts.driver);
  const qc = quotePreviewIdent(opts.colName || "new_col", opts.driver);
  const tp = opts.colType.trim() || "TEXT";
  const nullSql = opts.nullable ? "NULL" : "NOT NULL";
  const defSql = opts.hasDefault && opts.defaultVal.trim() !== ""
    ? ` DEFAULT ${/^-?\d+(?:\.\d+)?$/.test(opts.defaultVal.trim()) || /^(?:CURRENT_TIMESTAMP|NULL|TRUE|FALSE)$/i.test(opts.defaultVal.trim()) ? opts.defaultVal.trim() : `'${opts.defaultVal.trim().replace(/'/g, "''")}'`}`
    : "";

  if (opts.mode === "add") {
    const cmt = opts.driver === "mysql" && opts.comment.trim()
      ? ` COMMENT '${opts.comment.trim().replace(/'/g, "''")}'`
      : "";
    return `ALTER TABLE ${qt} ADD COLUMN ${qc} ${tp} ${nullSql}${defSql}${cmt};`;
  }

  const oldQc = quotePreviewIdent(opts.origName || opts.colName, opts.driver);
  if (opts.driver === "mysql") {
    const cmt = opts.comment.trim() ? ` COMMENT '${opts.comment.trim().replace(/'/g, "''")}'` : "";
    if (opts.origName && opts.colName !== opts.origName) {
      return `ALTER TABLE ${qt} CHANGE COLUMN ${oldQc} ${qc} ${tp} ${nullSql}${defSql}${cmt};`;
    }
    return `ALTER TABLE ${qt} MODIFY COLUMN ${qc} ${tp} ${nullSql}${defSql}${cmt};`;
  }
  if (opts.driver === "postgres") {
    const stmts: string[] = [];
    if (opts.origName && opts.colName !== opts.origName) {
      stmts.push(`ALTER TABLE ${qt} RENAME COLUMN ${oldQc} TO ${qc};`);
    }
    stmts.push(`ALTER TABLE ${qt} ALTER COLUMN ${qc} TYPE ${tp} USING ${qc}::${tp};`);
    stmts.push(`ALTER TABLE ${qt} ALTER COLUMN ${qc} ${opts.nullable ? "DROP NOT NULL" : "SET NOT NULL"};`);
    if (opts.hasDefault) {
      stmts.push(
        opts.defaultVal.trim() === ""
          ? `ALTER TABLE ${qt} ALTER COLUMN ${qc} DROP DEFAULT;`
          : `ALTER TABLE ${qt} ALTER COLUMN ${qc} SET DEFAULT ${opts.defaultVal.trim()};`,
      );
    }
    return stmts.join("\n");
  }
  return `-- SQLite 将在安全事务中重建表并更新 ${oldQc} -> ${qc} (${tp} ${nullSql}${defSql})`;
}

function openAlterColumnModal(opts: {
  conn: DbConnection;
  database: string;
  table: string;
  mode: "add" | "modify";
  column?: DbColumnMeta;
  onSuccess: () => void;
}): void {
  const isModify = opts.mode === "modify" && Boolean(opts.column);
  const orig = opts.column;
  const driver = opts.conn.type;

  let colName = orig?.name || "";
  let colType = orig?.type || (driver === "sqlite" ? "TEXT" : "VARCHAR(255)");
  let nullable = orig ? orig.nullable !== false : true;
  let defaultVal = orig?.defaultValue != null ? String(orig.defaultValue) : "";
  let hasDefault = orig?.defaultValue != null;
  let commentVal = orig?.comment || "";

  const wrap = document.createElement("div");
  wrap.className = "adb-portal-scope";
  wrap.style.display = "flex";
  wrap.style.flexDirection = "column";
  wrap.style.gap = "12px";

  const statusHost = document.createElement("div");
  const formGrid = document.createElement("div");
  formGrid.className = "adb-form-grid";

  const previewPre = document.createElement("pre");
  previewPre.className = "adb-code-pre";
  previewPre.style.maxHeight = "120px";

  const updatePreview = () => {
    previewPre.textContent = buildSqlPreview({
      driver,
      table: opts.table,
      mode: opts.mode,
      origName: orig?.name,
      colName: colName.trim(),
      colType,
      nullable,
      hasDefault,
      defaultVal,
      comment: commentVal,
    });
  };

  // 1. 字段名
  const nameField = document.createElement("div");
  nameField.className = "adb-field";
  const nameLbl = document.createElement("label");
  nameLbl.textContent = isModify ? "字段名称（可重命名）" : "新字段名称";
  const nameInput = createInput({
    value: colName,
    placeholder: "如 status / extra_info",
    onInput: (v) => {
      colName = v;
      updatePreview();
    },
  });
  nameField.append(nameLbl, nameInput.el);

  // 2. 数据类型
  const typeField = document.createElement("div");
  typeField.className = "adb-field";
  const typeLbl = document.createElement("label");
  typeLbl.textContent = "数据类型";
  const typeInput = createInput({
    value: colType,
    placeholder: "如 VARCHAR(255) / BIGINT / TEXT",
    onInput: (v) => {
      colType = v;
      updatePreview();
    },
  });
  typeField.append(typeLbl, typeInput.el);

  // 常用类型快捷按钮
  const presetField = document.createElement("div");
  presetField.className = "adb-field adb-field--full";
  const presetLbl = document.createElement("label");
  presetLbl.textContent = "常用类型快捷填充";
  const presetBar = document.createElement("div");
  presetBar.style.display = "flex";
  presetBar.style.flexWrap = "wrap";
  presetBar.style.gap = "6px";
  const presets = TYPE_PRESETS[(driver === "mysql" || driver === "postgres" ? driver : "sqlite")];
  for (const p of presets) {
    presetBar.appendChild(createButton({
      label: p,
      variant: "soft",
      size: "sm",
      onClick: () => {
        colType = p;
        typeInput.setValue(p);
        updatePreview();
      },
    }).el);
  }
  presetField.append(presetLbl, presetBar);

  // 3. 允许 NULL + 默认值
  const nullField = document.createElement("div");
  nullField.className = "adb-field";
  const nullLbl = document.createElement("label");
  nullLbl.textContent = "空值约束";
  const nullCb = createCheckbox({
    checked: nullable,
    label: "允许 NULL",
    onChange: (checked) => {
      nullable = checked;
      updatePreview();
    },
  });
  nullField.append(nullLbl, nullCb.el);

  const defField = document.createElement("div");
  defField.className = "adb-field";
  const defHead = document.createElement("div");
  defHead.style.display = "flex";
  defHead.style.alignItems = "center";
  defHead.style.justifyContent = "space-between";
  const defLbl = document.createElement("label");
  defLbl.textContent = "默认值";
  const defCb = createCheckbox({
    checked: hasDefault,
    label: "启用默认值",
    onChange: (checked) => {
      hasDefault = checked;
      updatePreview();
    },
  });
  defHead.append(defLbl, defCb.el);
  const defInput = createInput({
    value: defaultVal,
    placeholder: "如 0 / 'pending' / CURRENT_TIMESTAMP",
    onInput: (v) => {
      defaultVal = v;
      if (v !== "" && !hasDefault) {
        hasDefault = true;
        defCb.setChecked(true);
      }
      updatePreview();
    },
  });
  defField.append(defHead, defInput.el);

  formGrid.append(nameField, typeField, presetField, nullField, defField);

  if (driver === "mysql" || driver === "postgres") {
    const cmtField = document.createElement("div");
    cmtField.className = "adb-field adb-field--full";
    const cmtLbl = document.createElement("label");
    cmtLbl.textContent = "字段注释（可选）";
    const cmtInput = createInput({
      value: commentVal,
      placeholder: "字段业务说明",
      onInput: (v) => {
        commentVal = v;
        updatePreview();
      },
    });
    cmtField.append(cmtLbl, cmtInput.el);
    formGrid.appendChild(cmtField);
  }

  const sqlLbl = document.createElement("div");
  sqlLbl.style.fontSize = "12px";
  sqlLbl.style.fontWeight = "600";
  sqlLbl.style.color = "var(--rui-text-secondary)";
  sqlLbl.textContent = "将执行的 DDL 预览";

  updatePreview();
  wrap.append(statusHost, formGrid, sqlLbl, previewPre);

  const footer = document.createElement("div");
  footer.style.display = "flex";
  footer.style.gap = "8px";
  footer.appendChild(createButton({ label: "取消", variant: "secondary", size: "sm", onClick: () => modal.close() }).el);
  const submitBtn = createButton({
    label: isModify ? "确认修改字段" : "确认新增字段",
    variant: "primary",
    size: "sm",
    icon: "check",
    onClick: async () => {
      const nextName = colName.trim();
      if (!nextName) {
        statusHost.innerHTML = "";
        statusHost.appendChild(createAlert({ type: "error", title: "请填写字段名称" }).el);
        return;
      }
      if (!colType.trim()) {
        statusHost.innerHTML = "";
        statusHost.appendChild(createAlert({ type: "error", title: "请填写数据类型" }).el);
        return;
      }
      submitBtn.setLoading(true, "执行中...");
      try {
        await apiRequest("POST", "/api/db/alter-table", {
          connection: opts.conn.id,
          database: opts.database || undefined,
          table: opts.table,
          action: isModify ? "modify" : "add",
          column: isModify ? orig!.name : nextName,
          newName: nextName,
          type: colType.trim(),
          nullable,
          defaultValue: defaultVal,
          hasDefault,
          comment: commentVal,
          source: "ui",
        });
        toast.success(isModify ? `已修改字段 ${nextName}` : `已新增字段 ${nextName}`);
        modal.close();
        opts.onSuccess();
      } catch (err) {
        statusHost.innerHTML = "";
        statusHost.appendChild(createAlert({
          type: "error",
          title: "修改表结构失败",
          description: (err as Error).message,
        }).el);
      } finally {
        submitBtn.setLoading(false, isModify ? "确认修改字段" : "确认新增字段");
      }
    },
  });
  footer.appendChild(submitBtn.el);

  const modal = createModal({
    title: isModify ? `修改字段 · ${opts.table}.${orig!.name}` : `新增字段 · ${opts.table}`,
    content: wrap,
    footer,
    closeOnBackdrop: false,
  });
  modal.open();
}

export function renderStructureView(
  container: HTMLElement,
  state: PanelState,
  actions?: {
    activeConn?: DbConnection | null;
    onSchemaChanged?: () => void;
  },
): void {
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

  const conn = actions?.activeConn || null;
  const canAlter = Boolean(
    conn &&
    (conn.type === "sqlite" || conn.type === "mysql" || conn.type === "postgres") &&
    info.kind !== "view",
  );
  const isReadOnly = conn ? conn.readOnly !== false : true;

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

  // 2. 字段 / 列信息（支持新增、修改字段名/类型/约束、删列）
  const rawColumns = info.columns || [];
  const colRows = rawColumns.map((c) => ({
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
    rowActions: canAlter
      ? (_row, rowIdx) => {
          const colMeta = rawColumns[rowIdx];
          if (!colMeta) return null;
          const actWrap = document.createElement("div");
          actWrap.style.display = "inline-flex";
          actWrap.style.gap = "4px";

          actWrap.appendChild(createButton({
            label: "修改",
            variant: "ghost",
            size: "sm",
            icon: "pencil",
            disabled: isReadOnly,
            tooltip: isReadOnly ? "只读模式禁止修改字段，请编辑连接关闭「只读保护」" : "修改字段名、类型、可空或默认值",
            onClick: () => openAlterColumnModal({
              conn: conn!,
              database: state.activeDatabase,
              table: info.table,
              mode: "modify",
              column: colMeta,
              onSuccess: () => actions?.onSchemaChanged?.(),
            }),
          }).el);

          const delTrigger = createButton({
            label: "",
            variant: "ghost",
            size: "sm",
            icon: "trash-2",
            disabled: isReadOnly || rawColumns.length <= 1,
            tooltip: isReadOnly ? "只读模式禁止删除字段" : "删除该字段 (DROP COLUMN)",
          });
          if (isReadOnly || rawColumns.length <= 1) {
            actWrap.appendChild(delTrigger.el);
          } else {
            const delPop = createPopconfirm({
              trigger: delTrigger.el,
              title: `确认删除字段「${colMeta.name}」？该列数据将永久丢失！`,
              confirmText: "确认删除",
              onConfirm: async () => {
                try {
                  await apiRequest("POST", "/api/db/alter-table", {
                    connection: conn!.id,
                    database: state.activeDatabase || undefined,
                    table: info.table,
                    action: "drop",
                    column: colMeta.name,
                    source: "ui",
                  });
                  toast.success(`已删除字段 ${colMeta.name}`);
                  actions?.onSchemaChanged?.();
                } catch (err) {
                  toast.error((err as Error).message);
                }
              },
            });
            actWrap.appendChild(delPop.el);
          }
          return actWrap;
        }
      : undefined,
  });

  const addColBtn = canAlter
    ? createButton({
        label: "新增字段",
        variant: "soft",
        size: "sm",
        icon: "plus",
        disabled: isReadOnly,
        tooltip: isReadOnly ? "只读模式禁止新增字段，请编辑连接关闭「只读保护」" : "向当前表添加新列 (ADD COLUMN)",
        onClick: () => openAlterColumnModal({
          conn: conn!,
          database: state.activeDatabase,
          table: info.table,
          mode: "add",
          onSuccess: () => actions?.onSchemaChanged?.(),
        }),
      }).el
    : undefined;

  scroll.appendChild(createCard({
    title: `字段定义 (${colRows.length})`,
    headerExtra: addColBtn,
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
