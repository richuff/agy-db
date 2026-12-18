/**
 * dataGrid.ts — 数据浏览视图（表格/文档/Redis 键值分页浏览、筛选、排序、列控、脱敏、全表导出、可视化 CRUD 与 Redis 细粒度编辑）
 */
import {
  createAlert,
  createBadge,
  createButton,
  createCheckbox,
  createDropdown,
  createEmpty,
  createInput,
  createModal,
  createPopconfirm,
  createSelect,
  createSkeleton,
  toast,
} from "richuff-ui/vanilla";
import { apiRequest, type DbConnection, type DbExportResult } from "../api";
import { savePref, type PanelState } from "../state";
import {
  createSmartPagination,
  downloadBlob,
  exportRowsAsCsv,
  exportRowsAsJson,
  openRowDetailDrawer,
  renderRichDataTable,
} from "../utils";

type ColDef = { key: string; title: string; type?: string; pk?: boolean; sortable?: boolean };

function extractRowKeys(
  row: Record<string, unknown>,
  cols: ColDef[],
  isMongo: boolean,
): Record<string, unknown> {
  if (isMongo) {
    return { _id: row._id };
  }
  const pkCols = cols.filter((c) => c.pk);
  if (pkCols.length > 0) {
    const out: Record<string, unknown> = {};
    for (const c of pkCols) out[c.key] = row[c.key];
    return out;
  }
  const fallback: Record<string, unknown> = {};
  for (const c of cols.slice(0, 12)) {
    if (c.key in row) fallback[c.key] = row[c.key];
  }
  return fallback;
}

function detectRedisKeyType(state: PanelState): string {
  const item = state.tables.find((t) => t.name === state.activeTable);
  if (item?.type && item.type !== "key") return item.type.toLowerCase();
  const qp = String(state.preview?.queryPreview || "").toUpperCase();
  if (qp.startsWith("HGETALL")) return "hash";
  if (qp.startsWith("LRANGE")) return "list";
  if (qp.startsWith("SMEMBERS")) return "set";
  if (qp.startsWith("ZRANGE")) return "zset";
  if (qp.startsWith("XRANGE")) return "stream";
  return "string";
}

function openInsertRowModal(opts: {
  conn: DbConnection;
  database: string;
  table: string;
  columns: ColDef[];
  onInserted: () => void;
}): void {
  const wrap = document.createElement("div");
  wrap.className = "adb-portal-scope";
  wrap.style.display = "flex";
  wrap.style.flexDirection = "column";
  wrap.style.gap = "12px";

  const statusHost = document.createElement("div");
  wrap.appendChild(statusHost);

  const isMongo = opts.conn.type === "mongodb";
  let mongoJson = "{\n  \n}";
  const valuesMap: Record<string, { raw: string; isNull: boolean; type?: string; pk?: boolean }> = {};

  if (isMongo) {
    const hint = document.createElement("div");
    hint.style.fontSize = "12px";
    hint.style.color = "var(--rui-text-muted)";
    hint.textContent = "输入要插入的 JSON 文档（不填 _id 将自动生成 ObjectId）：";
    const editor = createInput({
      textarea: true,
      rows: 10,
      value: mongoJson,
      className: "adb-sql-textarea",
      onInput: (v) => { mongoJson = v; },
    });
    wrap.append(hint, editor.el);
  } else {
    const grid = document.createElement("div");
    grid.className = "adb-form-grid";
    grid.style.maxHeight = "380px";
    grid.style.overflowY = "auto";

    for (const col of opts.columns) {
      valuesMap[col.key] = { raw: "", isNull: false, type: col.type, pk: col.pk };
      const field = document.createElement("div");
      field.className = "adb-field";

      const head = document.createElement("div");
      head.style.display = "flex";
      head.style.alignItems = "center";
      head.style.justifyContent = "space-between";
      const lbl = document.createElement("label");
      lbl.textContent = col.pk ? `${col.key} (PK)` : col.key;
      const nullCb = createCheckbox({
        checked: false,
        label: "NULL",
        onChange: (checked) => { valuesMap[col.key].isNull = checked; },
      });
      head.append(lbl, nullCb.el);

      const inp = createInput({
        value: "",
        placeholder: col.pk ? `${col.type || "主键"}（留空使用自增/默认）` : (col.type || "留空使用默认"),
        onInput: (v) => {
          valuesMap[col.key].raw = v;
          if (v !== "") {
            valuesMap[col.key].isNull = false;
            nullCb.setChecked(false);
          }
        },
      });
      field.append(head, inp.el);
      grid.appendChild(field);
    }
    wrap.appendChild(grid);
  }

  const footer = document.createElement("div");
  footer.style.display = "flex";
  footer.style.gap = "8px";
  const cancelBtn = createButton({ label: "取消", variant: "secondary", size: "sm", onClick: () => modal.close() });
  const submitBtn = createButton({
    label: "确认新增",
    variant: "primary",
    size: "sm",
    icon: "plus",
    onClick: async () => {
      let rowPayload: Record<string, unknown> = {};
      if (isMongo) {
        try {
          const parsed = JSON.parse(mongoJson);
          if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
            throw new Error("文档必须是 JSON 对象");
          }
          rowPayload = parsed as Record<string, unknown>;
        } catch (err) {
          statusHost.innerHTML = "";
          statusHost.appendChild(createAlert({ type: "error", title: "JSON 解析失败", description: (err as Error).message }).el);
          return;
        }
      } else {
        for (const [k, info] of Object.entries(valuesMap)) {
          if (info.isNull) {
            rowPayload[k] = null;
          } else if (info.raw !== "") {
            const tp = String(info.type || "").toLowerCase();
            if (/(int|num|dec|float|double|real|serial)/.test(tp) && Number.isFinite(Number(info.raw))) {
              rowPayload[k] = Number(info.raw);
            } else if (/bool/.test(tp) && (info.raw === "true" || info.raw === "false")) {
              rowPayload[k] = info.raw === "true";
            } else {
              rowPayload[k] = info.raw;
            }
          }
        }
        if (Object.keys(rowPayload).length === 0) {
          statusHost.innerHTML = "";
          statusHost.appendChild(createAlert({ type: "error", title: "请至少填写一个字段值" }).el);
          return;
        }
      }

      submitBtn.setLoading(true, "写入中...");
      try {
        await apiRequest("POST", "/api/db/row/insert", {
          connection: opts.conn.id,
          database: opts.database || undefined,
          table: opts.table,
          row: rowPayload,
        });
        toast.success(`已向 ${opts.table} 新增 1 条记录`);
        modal.close();
        opts.onInserted();
      } catch (err) {
        statusHost.innerHTML = "";
        statusHost.appendChild(createAlert({ type: "error", title: "新增失败", description: (err as Error).message }).el);
      } finally {
        submitBtn.setLoading(false, "确认新增");
      }
    },
  });
  footer.append(cancelBtn.el, submitBtn.el);

  const modal = createModal({
    title: isMongo ? `新增文档 · ${opts.table}` : `新增记录 · ${opts.table}`,
    content: wrap,
    footer,
    closeOnBackdrop: false,
  });
  modal.open();
}

function openRedisSetKeyModal(opts: {
  conn: DbConnection;
  database: string;
  presetKey?: string;
  presetType?: string;
  presetField?: string;
  presetValue?: string;
  presetScore?: string;
  onSaved: (key: string) => void;
}): void {
  let keyVal = opts.presetKey || "";
  let typeVal = opts.presetType || "string";
  let fieldVal = opts.presetField || "";
  let scoreVal = opts.presetScore || "0";
  let valueVal = opts.presetValue || "";
  let ttlVal = "";

  const wrap = document.createElement("div");
  wrap.className = "adb-portal-scope";
  wrap.style.display = "flex";
  wrap.style.flexDirection = "column";
  wrap.style.gap = "12px";

  const statusHost = document.createElement("div");
  const fieldsHost = document.createElement("div");
  fieldsHost.className = "adb-form-grid";
  wrap.append(statusHost, fieldsHost);

  const renderFields = () => {
    fieldsHost.innerHTML = "";

    const keyField = document.createElement("div");
    keyField.className = "adb-field";
    const keyLbl = document.createElement("label");
    keyLbl.textContent = "Key 名称";
    const keyInp = createInput({
      value: keyVal,
      disabled: Boolean(opts.presetKey),
      placeholder: "如 user:1001",
      onInput: (v) => { keyVal = v; },
    });
    keyField.append(keyLbl, keyInp.el);

    const typeField = document.createElement("div");
    typeField.className = "adb-field";
    const typeLbl = document.createElement("label");
    typeLbl.textContent = "数据类型";
    const typeSel = createSelect({
      fullWidth: true,
      searchable: false,
      disabled: Boolean(opts.presetKey),
      value: typeVal,
      options: [
        { value: "string", label: "String" },
        { value: "hash", label: "Hash (HSET)" },
        { value: "list", label: "List (RPUSH)" },
        { value: "set", label: "Set (SADD)" },
        { value: "zset", label: "ZSet (ZADD)" },
      ],
      onChange: (next) => {
        typeVal = next;
        renderFields();
      },
    });
    typeField.append(typeLbl, typeSel.el);
    fieldsHost.append(keyField, typeField);

    if (typeVal === "hash") {
      const fDiv = document.createElement("div");
      fDiv.className = "adb-field adb-field--full";
      const fLbl = document.createElement("label");
      fLbl.textContent = "Hash Field（键名）";
      const fInp = createInput({
        value: fieldVal,
        placeholder: "如 name / email",
        onInput: (v) => { fieldVal = v; },
      });
      fDiv.append(fLbl, fInp.el);
      fieldsHost.appendChild(fDiv);
    }

    if (typeVal === "zset") {
      const sDiv = document.createElement("div");
      sDiv.className = "adb-field adb-field--full";
      const sLbl = document.createElement("label");
      sLbl.textContent = "Score（数字分值）";
      const sInp = createInput({
        value: scoreVal,
        placeholder: "0",
        onInput: (v) => { scoreVal = v; },
      });
      sDiv.append(sLbl, sInp.el);
      fieldsHost.appendChild(sDiv);
    }

    const vDiv = document.createElement("div");
    vDiv.className = "adb-field adb-field--full";
    const vLbl = document.createElement("label");
    vLbl.textContent = typeVal === "set" || typeVal === "zset" ? "Member 值" : "Value 内容";
    const vInp = createInput({
      textarea: true,
      rows: 4,
      value: valueVal,
      className: "adb-sql-textarea",
      placeholder: "输入字符串或 JSON 值...",
      onInput: (v) => { valueVal = v; },
    });
    vDiv.append(vLbl, vInp.el);
    fieldsHost.appendChild(vDiv);

    if (!opts.presetKey) {
      const ttlDiv = document.createElement("div");
      ttlDiv.className = "adb-field adb-field--full";
      const ttlLbl = document.createElement("label");
      ttlLbl.textContent = "过期时间 TTL（秒，留空永不过期）";
      const ttlInp = createInput({
        value: ttlVal,
        placeholder: "例如 3600（-1 或留空表示永不过期）",
        onInput: (v) => { ttlVal = v; },
      });
      ttlDiv.append(ttlLbl, ttlInp.el);
      fieldsHost.appendChild(ttlDiv);
    }
  };
  renderFields();

  const footer = document.createElement("div");
  footer.style.display = "flex";
  footer.style.gap = "8px";
  const cancelBtn = createButton({ label: "取消", variant: "secondary", size: "sm", onClick: () => modal.close() });
  const saveBtn = createButton({
    label: "写入 Redis",
    variant: "primary",
    size: "sm",
    icon: "check",
    onClick: async () => {
      if (!keyVal.trim()) {
        statusHost.innerHTML = "";
        statusHost.appendChild(createAlert({ type: "error", title: "请填写 Key 名称" }).el);
        return;
      }
      saveBtn.setLoading(true, "写入中...");
      try {
        await apiRequest("POST", "/api/db/redis/set", {
          connection: opts.conn.id,
          database: opts.database || "0",
          key: keyVal.trim(),
          type: typeVal,
          field: typeVal === "hash" ? fieldVal : undefined,
          score: typeVal === "zset" ? Number(scoreVal) : undefined,
          value: valueVal,
          ttl: ttlVal.trim() !== "" ? Number(ttlVal) : undefined,
        });
        toast.success(`已更新 Redis Key: ${keyVal.trim()}`);
        modal.close();
        opts.onSaved(keyVal.trim());
      } catch (err) {
        statusHost.innerHTML = "";
        statusHost.appendChild(createAlert({ type: "error", title: "写入失败", description: (err as Error).message }).el);
      } finally {
        saveBtn.setLoading(false, "写入 Redis");
      }
    },
  });
  footer.append(cancelBtn.el, saveBtn.el);

  const modal = createModal({
    title: opts.presetKey ? `编辑 Redis Key · ${opts.presetKey}` : "新增 Redis Key",
    content: wrap,
    footer,
    closeOnBackdrop: false,
  });
  modal.open();
}

function openRedisTtlModal(opts: {
  conn: DbConnection;
  database: string;
  key: string;
  onUpdated: () => void;
}): void {
  let ttlVal = "-1";
  const wrap = document.createElement("div");
  wrap.className = "adb-portal-scope";
  wrap.style.display = "flex";
  wrap.style.flexDirection = "column";
  wrap.style.gap = "10px";

  const statusHost = document.createElement("div");
  const inp = createInput({
    value: ttlVal,
    placeholder: "秒数（>0 设置 EXPIRE，<=0 执行 PERSIST 永不过期）",
    onInput: (v) => { ttlVal = v; },
  });

  const presets = document.createElement("div");
  presets.style.display = "flex";
  presets.style.gap = "6px";
  presets.style.flexWrap = "wrap";
  for (const p of [
    { label: "60 秒", val: "60" },
    { label: "10 分钟", val: "600" },
    { label: "1 小时", val: "3600" },
    { label: "24 小时", val: "86400" },
    { label: "永不过期 (-1)", val: "-1" },
  ]) {
    presets.appendChild(createButton({
      label: p.label,
      variant: "soft",
      size: "sm",
      onClick: () => {
        ttlVal = p.val;
        inp.setValue(p.val);
      },
    }).el);
  }

  wrap.append(statusHost, inp.el, presets);

  const footer = document.createElement("div");
  footer.style.display = "flex";
  footer.style.gap = "8px";
  footer.appendChild(createButton({ label: "取消", variant: "secondary", size: "sm", onClick: () => modal.close() }).el);
  const saveBtn = createButton({
    label: "应用 TTL",
    variant: "primary",
    size: "sm",
    icon: "clock",
    onClick: async () => {
      saveBtn.setLoading(true, "更新中...");
      try {
        const res = await apiRequest<{ ok: boolean; ttl: number }>("POST", "/api/db/redis/ttl", {
          connection: opts.conn.id,
          database: opts.database || "0",
          key: opts.key,
          ttl: Number(ttlVal),
        });
        toast.success(res.ttl > 0 ? `已设置 ${opts.key} TTL 为 ${res.ttl}s` : `已将 ${opts.key} 设为永不过期`);
        modal.close();
        opts.onUpdated();
      } catch (err) {
        statusHost.innerHTML = "";
        statusHost.appendChild(createAlert({ type: "error", title: "设置失败", description: (err as Error).message }).el);
      } finally {
        saveBtn.setLoading(false, "应用 TTL");
      }
    },
  });
  footer.appendChild(saveBtn.el);

  const modal = createModal({
    title: `设置 TTL · ${opts.key}`,
    content: wrap,
    footer,
  });
  modal.open();
}

export function renderDataGridView(
  container: HTMLElement,
  state: PanelState,
  activeConn: DbConnection,
  actions: {
    reloadPreview: () => void;
    reloadTables: () => void;
    rerender: () => void;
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
  const isReadOnly = activeConn.readOnly !== false;
  const isRedis = activeConn.type === "redis";
  const isMongo = activeConn.type === "mongodb";
  const tableKey = `${activeConn.id}:${state.activeDatabase || "default"}:${state.activeTable}`;
  const hiddenCols = state.hiddenColsByTable[tableKey] || [];
  const visibleColumns = cols.map((c) => c.key).filter((k) => !hiddenCols.includes(k));
  const colWidths = state.colWidthsByTable[tableKey] || {};
  const effectiveMaskOn = state.maskOverride !== null
    ? state.maskOverride
    : activeConn.maskSensitive !== false;
  const maskedColumns = state.preview?.maskedColumns || [];
  const redisKeyType = isRedis && state.activeTable !== "*" ? detectRedisKeyType(state) : "";

  // 1. 工具栏（即使查询出错也始终保留，方便直接修改 WHERE 或点击重置）
  if (state.activeTable) {
    const toolbar = document.createElement("div");
    toolbar.className = "adb-toolbar";

    const leftGroup = document.createElement("div");
    leftGroup.className = "adb-toolbar-group";

    if (isRedis && state.activeTable !== "*") {
      leftGroup.appendChild(createButton({
        label: "返回 Keys",
        variant: "soft",
        size: "sm",
        icon: "layers",
        onClick: () => actions.selectTable("*"),
      }).el);
    }

    const searchInput = createInput({
      value: state.dataSearch,
      placeholder: isRedis
        ? "Key 模式或值过滤..."
        : isMongo
          ? "全文搜索字符串字段..."
          : "快速模糊搜索全部列...",
      onInput: (v) => { state.dataSearch = v; },
    });
    searchInput.el.style.width = "190px";
    searchInput.el.addEventListener("keydown", (e: Event) => {
      if ((e as KeyboardEvent).key === "Enter") {
        state.page = 1;
        actions.reloadPreview();
      }
    });
    leftGroup.appendChild(searchInput.el);

    if (!isRedis) {
      const whereInput = createInput({
        value: state.dataWhere,
        placeholder: isMongo
          ? 'JSON 过滤: {"status":"active"}'
          : "WHERE 条件（如 id > 10）",
        onInput: (v) => { state.dataWhere = v; },
      });
      whereInputRef = whereInput;
      whereInput.el.style.width = "210px";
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

    // CRUD / Redis 写入按钮组
    if (isRedis) {
      if (state.activeTable === "*") {
        rightGroup.appendChild(createButton({
          label: "新增 Key",
          variant: "soft",
          size: "sm",
          icon: "plus",
          disabled: isReadOnly,
          tooltip: isReadOnly ? "只读模式禁止新增 Key，请编辑连接关闭「只读保护」" : "新建 Redis Key",
          onClick: () => openRedisSetKeyModal({
            conn: activeConn,
            database: state.activeDatabase || "0",
            onSaved: () => {
              actions.reloadTables();
              actions.reloadPreview();
            },
          }),
        }).el);
      } else {
        rightGroup.appendChild(createButton({
          label: redisKeyType === "string" ? "编辑值" : "新增/编辑项",
          variant: "soft",
          size: "sm",
          icon: "pencil",
          disabled: isReadOnly || redisKeyType === "stream",
          tooltip: isReadOnly ? "只读模式禁止编辑，请编辑连接关闭「只读保护」" : `编辑当前 ${redisKeyType.toUpperCase()} Key`,
          onClick: () => openRedisSetKeyModal({
            conn: activeConn,
            database: state.activeDatabase || "0",
            presetKey: state.activeTable,
            presetType: redisKeyType,
            presetValue: redisKeyType === "string" && rows[0] ? (typeof rows[0].value === "object" ? JSON.stringify(rows[0].value, null, 2) : String(rows[0].value ?? "")) : "",
            onSaved: () => actions.reloadPreview(),
          }),
        }).el);

        rightGroup.appendChild(createButton({
          label: "TTL",
          variant: "secondary",
          size: "sm",
          icon: "clock",
          disabled: isReadOnly,
          tooltip: isReadOnly ? "只读模式禁止修改 TTL" : "设置 Key 过期时间 (EXPIRE / PERSIST)",
          onClick: () => openRedisTtlModal({
            conn: activeConn,
            database: state.activeDatabase || "0",
            key: state.activeTable,
            onUpdated: () => {
              actions.reloadTables();
              actions.reloadPreview();
            },
          }),
        }).el);
      }
    } else {
      rightGroup.appendChild(createButton({
        label: "新增行",
        variant: "soft",
        size: "sm",
        icon: "plus",
        disabled: isReadOnly || (!isMongo && cols.length === 0),
        tooltip: isReadOnly ? "只读模式禁止新增，请编辑连接关闭「只读保护」" : "向当前表/集合插入新记录",
        onClick: () => openInsertRowModal({
          conn: activeConn,
          database: state.activeDatabase,
          table: state.activeTable,
          columns: cols,
          onInserted: () => actions.reloadPreview(),
        }),
      }).el);

      if (!isReadOnly && state.selectedRowIndices.size > 0) {
        const delTrigger = createButton({
          label: `删除 (${state.selectedRowIndices.size})`,
          variant: "danger",
          size: "sm",
          icon: "trash-2",
        });
        const delPop = createPopconfirm({
          trigger: delTrigger.el,
          title: `确认删除选中的 ${state.selectedRowIndices.size} 条记录？此操作不可撤销。`,
          confirmText: "确认删除",
          onConfirm: async () => {
            const rowsKeys = Array.from(state.selectedRowIndices)
              .map((idx) => rows[idx])
              .filter(Boolean)
              .map((r) => extractRowKeys(r, cols, isMongo));
            try {
              const res = await apiRequest<{ ok: boolean; deletedRows?: number }>("POST", "/api/db/row/delete", {
                connection: activeConn.id,
                database: state.activeDatabase || undefined,
                table: state.activeTable,
                rowsKeys,
              });
              state.selectedRowIndices.clear();
              toast.success(`已删除 ${res.deletedRows ?? rowsKeys.length} 条记录`);
              actions.reloadPreview();
            } catch (err) {
              toast.error((err as Error).message);
            }
          },
        });
        rightGroup.appendChild(delPop.el);
      }
    }

    // 敏感列脱敏开关
    rightGroup.appendChild(createButton({
      label: effectiveMaskOn
        ? (maskedColumns.length > 0 ? `脱敏(${maskedColumns.length})` : "脱敏")
        : "原文",
      variant: effectiveMaskOn ? "soft" : "ghost",
      size: "sm",
      icon: effectiveMaskOn ? "shield-check" : "shield-alert",
      tooltip: effectiveMaskOn
        ? "敏感字段自动脱敏已开启（点击切换为显示原文）"
        : "脱敏保护已临时关闭（点击重新开启脱敏）",
      onClick: () => {
        state.maskOverride = !effectiveMaskOn;
        actions.reloadPreview();
      },
    }).el);

    // 固定首列开关
    rightGroup.appendChild(createButton({
      label: "固定首列",
      variant: state.stickyFirstCol ? "soft" : "ghost",
      size: "sm",
      icon: "layers",
      tooltip: "左右滚动时固定首列",
      onClick: () => {
        state.stickyFirstCol = !state.stickyFirstCol;
        savePref("stickyFirstCol", state.stickyFirstCol);
        actions.rerender();
      },
    }).el);

    // 列显隐选择器
    if (cols.length > 1) {
      const colBtn = createButton({
        label: hiddenCols.length > 0 ? `列 (${visibleColumns.length}/${cols.length})` : "列",
        variant: hiddenCols.length > 0 ? "soft" : "ghost",
        size: "sm",
        icon: "sliders-horizontal",
        tooltip: "勾选显示的列 / 重置列宽",
        onClick: (e) => {
          e.stopPropagation();
          const existing = document.getElementById("__agy_db_col_picker__");
          if (existing) {
            existing.remove();
            return;
          }
          const rect = colBtn.el.getBoundingClientRect();
          const panel = document.createElement("div");
          panel.id = "__agy_db_col_picker__";
          panel.className = "adb-col-picker-panel";
          panel.style.top = `${Math.min(window.innerHeight - 330, rect.bottom + 6)}px`;
          panel.style.left = `${Math.max(12, Math.min(window.innerWidth - 252, rect.right - 240))}px`;

          const head = document.createElement("div");
          head.style.display = "flex";
          head.style.alignItems = "center";
          head.style.justifyContent = "space-between";
          const title = document.createElement("strong");
          title.style.fontSize = "12px";
          title.textContent = "显示列配置";
          const resetBtn = createButton({
            label: "全选/重置",
            variant: "ghost",
            size: "sm",
            onClick: () => {
              delete state.hiddenColsByTable[tableKey];
              delete state.colWidthsByTable[tableKey];
              savePref("hiddenColsByTable", state.hiddenColsByTable);
              savePref("colWidthsByTable", state.colWidthsByTable);
              panel.remove();
              actions.rerender();
            },
          });
          head.append(title, resetBtn.el);

          const list = document.createElement("div");
          list.className = "adb-col-picker-list";
          for (const c of cols) {
            const cb = createCheckbox({
              checked: !hiddenCols.includes(c.key),
              label: c.pk ? `${c.key} (PK)` : c.key,
              onChange: (checked) => {
                const curHidden = new Set(state.hiddenColsByTable[tableKey] || []);
                if (checked) curHidden.delete(c.key);
                else {
                  if (cols.length - curHidden.size <= 1) {
                    toast.warning("至少保留显示 1 列");
                    cb.setChecked(true);
                    return;
                  }
                  curHidden.add(c.key);
                }
                state.hiddenColsByTable[tableKey] = Array.from(curHidden);
                savePref("hiddenColsByTable", state.hiddenColsByTable);
                actions.rerender();
              },
            });
            list.appendChild(cb.el);
          }
          panel.append(head, list);
          document.body.appendChild(panel);

          const onDocClick = (ev: MouseEvent) => {
            if (!panel.contains(ev.target as Node) && ev.target !== colBtn.el) {
              panel.remove();
              document.removeEventListener("mousedown", onDocClick);
            }
          };
          window.setTimeout(() => document.addEventListener("mousedown", onDocClick), 0);
        },
      });
      rightGroup.appendChild(colBtn.el);
    }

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
    pageSizeSel.el.style.minWidth = "102px";
    rightGroup.appendChild(pageSizeSel.el);

    // 导出下拉菜单（当前页 + 全表）
    const exportTrigger = createButton({
      label: "导出",
      variant: "secondary",
      size: "sm",
      icon: "download",
      disabled: rows.length === 0,
      tooltip: "导出当前页或整表数据（CSV / JSON）",
    });
    const exportDropdown = createDropdown({
      trigger: exportTrigger.el,
      items: [
        { key: "page-csv", label: `导出当前页 CSV (${rows.length} 行)`, icon: "download" },
        { key: "page-json", label: `导出当前页 JSON (${rows.length} 行)`, icon: "code-2" },
        { key: "full-csv", label: "导出全表 CSV (最多 5 万行)", icon: "cloud-download", divided: true },
        { key: "full-json", label: "导出全表 JSON (最多 5 万行)", icon: "file-up" },
      ],
      onSelect: async (key) => {
        if (key === "page-csv") {
          exportRowsAsCsv(`${state.activeTable}.csv`, cols, rows);
        } else if (key === "page-json") {
          exportRowsAsJson(`${state.activeTable}.json`, rows);
        } else if (key === "full-csv" || key === "full-json") {
          const fmt = key === "full-csv" ? "csv" : "json";
          toast.info(`正在后台分批导出全表 (${fmt.toUpperCase()})...`);
          try {
            const res = await apiRequest<DbExportResult>("POST", "/api/db/export", {
              connection: activeConn.id,
              database: state.activeDatabase || undefined,
              table: state.activeTable,
              format: fmt,
              maxRows: 50000,
              sortBy: state.sortBy,
              sortDir: state.sortDir,
              search: state.dataSearch,
              where: state.dataWhere,
              maskSensitive: effectiveMaskOn,
            });
            downloadBlob(
              res.filename,
              res.content,
              fmt === "csv" ? "text/csv;charset=utf-8" : "application/json;charset=utf-8",
            );
            toast.success(
              `已导出 ${res.rowCount} 条全表数据 (${fmt.toUpperCase()})${res.truncated ? " · 已达 5 万行上限" : ""}`,
            );
          } catch (err) {
            toast.error(`全表导出失败: ${(err as Error).message}`);
          }
        }
      },
    });
    rightGroup.appendChild(exportDropdown.el);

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

  const canInlineEditRow = !isReadOnly && (!isRedis || (state.activeTable !== "*" && (redisKeyType === "string" || redisKeyType === "hash")));

  if (!state.preview || cols.length === 0) {
    scrollArea.appendChild(createEmpty({
      icon: "inbox",
      description: "当前结果集为空",
    }).el);
  } else {
    const canDeleteRedisSubItem = !isReadOnly && isRedis && state.activeTable !== "*" && ["hash", "set", "zset", "list"].includes(redisKeyType);

    const tableEl = renderRichDataTable({
      columns: cols,
      rows,
      visibleColumns,
      columnWidths: colWidths,
      onColumnResize: (colKey, widthPx) => {
        if (!state.colWidthsByTable[tableKey]) state.colWidthsByTable[tableKey] = {};
        state.colWidthsByTable[tableKey][colKey] = widthPx;
        savePref("colWidthsByTable", state.colWidthsByTable);
      },
      stickyFirstCol: state.stickyFirstCol,
      selectable: !isReadOnly && !isRedis,
      selectedIndices: state.selectedRowIndices,
      onSelectionChange: (next) => {
        state.selectedRowIndices = next;
        actions.rerender();
      },
      editable: canInlineEditRow,
      onCellSave: async (row, _rowIdx, colKey, nextVal) => {
        if (effectiveMaskOn && maskedColumns.includes(colKey)) {
          throw new Error(`列 "${colKey}" 当前处于脱敏保护，请先关闭工具栏「脱敏」再修改`);
        }
        if (isRedis) {
          if (redisKeyType === "string" && colKey === "value") {
            await apiRequest("POST", "/api/db/redis/set", {
              connection: activeConn.id,
              database: state.activeDatabase || "0",
              key: state.activeTable,
              type: "string",
              value: nextVal,
            });
            toast.success("已更新 Redis String 值");
            actions.reloadPreview();
            return;
          }
          if (redisKeyType === "hash" && colKey === "value") {
            await apiRequest("POST", "/api/db/redis/set", {
              connection: activeConn.id,
              database: state.activeDatabase || "0",
              key: state.activeTable,
              type: "hash",
              field: String(row.field ?? ""),
              value: nextVal,
            });
            toast.success(`已更新 Hash 字段 ${String(row.field ?? "")}`);
            actions.reloadPreview();
            return;
          }
          throw new Error("请双击 Value 列进行行内编辑");
        }
        const keyValues = extractRowKeys(row, cols, isMongo);
        await apiRequest("POST", "/api/db/row/update", {
          connection: activeConn.id,
          database: state.activeDatabase || undefined,
          table: state.activeTable,
          keyValues,
          changes: { [colKey]: nextVal },
        });
        toast.success(`已更新字段 ${colKey}`);
        actions.reloadPreview();
      },
      rowActions: canDeleteRedisSubItem
        ? (row) => {
            const trigger = createButton({
              label: "",
              variant: "ghost",
              size: "sm",
              icon: "trash-2",
              tooltip: "删除此项",
            });
            const pop = createPopconfirm({
              trigger: trigger.el,
              title: "确认从该 Redis Key 中移除此项？",
              confirmText: "移除",
              onConfirm: async () => {
                try {
                  await apiRequest("POST", "/api/db/redis/remove-field", {
                    connection: activeConn.id,
                    database: state.activeDatabase || "0",
                    key: state.activeTable,
                    type: redisKeyType,
                    field: redisKeyType === "hash" ? row.field : undefined,
                    member: redisKeyType === "list" ? row.value : row.member,
                  });
                  toast.success("已移除该子项");
                  actions.reloadPreview();
                } catch (err) {
                  toast.error((err as Error).message);
                }
              },
            });
            return pop.el;
          }
        : undefined,
      sortBy: state.sortBy,
      sortDir: state.sortDir,
      sortable: !isRedis,
      onSortChange: (next) => {
        state.sortBy = next.key;
        state.sortDir = next.dir;
        state.page = 1;
        actions.reloadPreview();
      },
      columnTooltip: isMongo
        ? "点击将该字段填入 JSON 过滤（点击右侧箭头排序）"
        : "点击将该字段填入 WHERE 条件（点击右侧箭头排序）",
      onColumnClick: isRedis
        ? undefined
        : (colKey) => {
            if (!whereInputRef) return;
            const cur = whereInputRef.getValue();
            let nextVal = "";
            if (isMongo) {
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
              const pos = isMongo && nextVal.endsWith('""}')
                ? nextVal.length - 2
                : nextVal.length;
              whereInputRef.el.setSelectionRange(pos, pos);
            }
          },
      onRowClick: (row, idx) => {
        if (isRedis && state.activeTable === "*" && typeof row.key === "string") {
          actions.selectTable(row.key);
          return;
        }
        openRowDetailDrawer({
          title: `${state.activeTable} · 第 ${(state.page - 1) * state.pageSize + idx + 1} 条详情`,
          row,
          columns: cols,
          editable: !isReadOnly && !isRedis,
          isMongo,
          maskedColumns: effectiveMaskOn ? maskedColumns : [],
          onSave: async (changes) => {
            const keyValues = extractRowKeys(row, cols, isMongo);
            await apiRequest("POST", "/api/db/row/update", {
              connection: activeConn.id,
              database: state.activeDatabase || undefined,
              table: state.activeTable,
              keyValues,
              changes,
            });
            toast.success("已保存行修改");
            actions.reloadPreview();
          },
        });
      },
    });
    scrollArea.appendChild(tableEl);
  }

  gridBox.appendChild(scrollArea);

  // 4. 底部分页与状态栏
  if (state.preview) {
    const footer = document.createElement("div");
    footer.className = "adb-grid-footer";

    const metaLeft = document.createElement("div");
    metaLeft.style.display = "flex";
    metaLeft.style.alignItems = "center";
    metaLeft.style.gap = "8px";
    metaLeft.style.flexWrap = "wrap";
    const timing = document.createElement("span");
    timing.style.fontSize = "12px";
    timing.style.color = "var(--rui-text-muted)";
    timing.textContent = `耗时 ${state.preview.executionMs ?? 0} ms`;
    metaLeft.appendChild(timing);

    if (canInlineEditRow) {
      metaLeft.appendChild(createBadge({
        label: "双击单元格可直接编辑",
        variant: "neutral",
      }).el);
    }

    if (effectiveMaskOn && maskedColumns.length > 0) {
      metaLeft.appendChild(createBadge({
        label: `已脱敏: ${maskedColumns.join(", ")}`,
        variant: "warning",
      }).el);
    }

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
        state.selectedRowIndices.clear();
        actions.reloadPreview();
      },
    });

    footer.append(metaLeft, pager);
    gridBox.appendChild(footer);
  }

  container.appendChild(gridBox);
}
