/**
 * schemaTools.ts — 整库 DDL 导出弹窗与跨库 / 跨环境 Schema Diff 对比弹窗
 */
import {
  createAlert,
  createBadge,
  createButton,
  createEmpty,
  createModal,
  createSelect,
  createSkeleton,
  toast,
} from "richuff-ui/vanilla";
import {
  apiRequest,
  type DbConnection,
  type DbDatabaseItem,
  type DbDumpDdlResult,
  type DbSchemaDiffResult,
} from "../api";
import { copyText, downloadBlob } from "../utils";

export function openDdlDumpModal(opts: {
  conn: DbConnection;
  database?: string;
}): void {
  const wrap = document.createElement("div");
  wrap.className = "adb-portal-scope";
  wrap.style.display = "flex";
  wrap.style.flexDirection = "column";
  wrap.style.gap = "10px";
  wrap.style.minWidth = "min(680px, 84vw)";

  const bodyHost = document.createElement("div");
  bodyHost.style.display = "flex";
  bodyHost.style.flexDirection = "column";
  bodyHost.style.gap = "10px";
  wrap.appendChild(bodyHost);

  let ddlContent = "";
  let dbLabel = opts.database || opts.conn.database || opts.conn.name;

  const footer = document.createElement("div");
  footer.style.display = "flex";
  footer.style.gap = "8px";
  const closeBtn = createButton({ label: "关闭", variant: "secondary", size: "sm", onClick: () => modal.close() });
  const copyBtn = createButton({
    label: "复制 DDL",
    variant: "soft",
    size: "sm",
    icon: "code-2",
    disabled: true,
    onClick: () => void copyText(ddlContent, "整库 DDL"),
  });
  const dlBtn = createButton({
    label: "下载 .sql",
    variant: "primary",
    size: "sm",
    icon: "download",
    disabled: true,
    onClick: () => {
      const safeName = dbLabel.replace(/[^\w.-]+/g, "_") || "schema";
      downloadBlob(`${safeName}_ddl.sql`, ddlContent, "text/sql;charset=utf-8");
      toast.success(`已下载 ${safeName}_ddl.sql`);
    },
  });
  footer.append(closeBtn.el, copyBtn.el, dlBtn.el);

  const modal = createModal({
    title: `整库 DDL 导出 · ${opts.conn.name}${opts.database ? ` / ${opts.database}` : ""}`,
    content: wrap,
    footer,
  });
  modal.open();

  for (let i = 0; i < 6; i++) {
    bodyHost.appendChild(createSkeleton({ height: "22px", width: i === 0 ? "50%" : "100%" }).el);
  }

  void apiRequest<DbDumpDdlResult>("POST", "/api/db/dump-ddl", {
    connection: opts.conn.id,
    database: opts.database || undefined,
  })
    .then((res) => {
      bodyHost.innerHTML = "";
      ddlContent = res.ddl || "";
      dbLabel = res.database || dbLabel;
      const metaBar = document.createElement("div");
      metaBar.style.display = "flex";
      metaBar.style.alignItems = "center";
      metaBar.style.gap = "8px";
      metaBar.appendChild(createBadge({ label: `已导出 ${res.tableCount} 个对象 DDL`, variant: "brand" }).el);
      metaBar.appendChild(createBadge({ label: `${ddlContent.length} 字符`, variant: "neutral" }).el);

      const pre = document.createElement("pre");
      pre.className = "adb-code-pre";
      pre.style.maxHeight = "440px";
      pre.textContent = ddlContent || "-- 当前数据库暂无可导出的 DDL 对象";

      bodyHost.append(metaBar, pre);
      copyBtn.el.disabled = !ddlContent;
      dlBtn.el.disabled = !ddlContent;
    })
    .catch((err) => {
      bodyHost.innerHTML = "";
      bodyHost.appendChild(createAlert({
        type: "error",
        title: "导出整库 DDL 失败",
        description: (err as Error).message,
      }).el);
    });
}

export function openSchemaDiffModal(opts: {
  connections: DbConnection[];
  activeConn: DbConnection | null;
  activeDatabase: string;
}): void {
  const conns = opts.connections.filter((c) => c.type !== "redis");
  if (conns.length === 0) {
    toast.warning("暂无支持结构对比的数据库连接（支持 SQLite / MySQL / PostgreSQL / MongoDB）");
    return;
  }

  let srcConnId = opts.activeConn && opts.activeConn.type !== "redis" ? opts.activeConn.id : conns[0].id;
  let tgtConnId = conns.find((c) => c.id !== srcConnId)?.id || srcConnId;
  let srcDbs: DbDatabaseItem[] = [];
  let tgtDbs: DbDatabaseItem[] = [];
  let srcDb = opts.activeDatabase || "";
  let tgtDb = "";
  let diffResult: DbSchemaDiffResult | null = null;
  let loading = false;
  let errorMsg = "";

  const wrap = document.createElement("div");
  wrap.className = "adb-portal-scope";
  wrap.style.display = "flex";
  wrap.style.flexDirection = "column";
  wrap.style.gap = "12px";
  wrap.style.minWidth = "min(740px, 86vw)";

  const controlsHost = document.createElement("div");
  controlsHost.className = "adb-form-grid";
  const resultHost = document.createElement("div");
  resultHost.style.display = "flex";
  resultHost.style.flexDirection = "column";
  resultHost.style.gap = "10px";
  wrap.append(controlsHost, resultHost);

  const loadDbList = async (connId: string): Promise<DbDatabaseItem[]> => {
    try {
      const res = await apiRequest<{ ok: boolean; databases: DbDatabaseItem[] }>("POST", "/api/db/databases", {
        connection: connId,
      });
      return res.databases || [];
    } catch {
      return [];
    }
  };

  const renderResult = () => {
    resultHost.innerHTML = "";
    if (loading) {
      for (let i = 0; i < 4; i++) {
        resultHost.appendChild(createSkeleton({ height: "26px", width: "100%" }).el);
      }
      return;
    }
    if (errorMsg) {
      resultHost.appendChild(createAlert({ type: "error", title: "结构对比失败", description: errorMsg }).el);
      return;
    }
    if (!diffResult) {
      resultHost.appendChild(createEmpty({
        icon: "layers",
        description: "选择源库与目标库后点击「开始对比」，自动识别新增/缺失表与列/索引差异",
      }).el);
      return;
    }

    const s = diffResult.summary;
    const summaryEl = document.createElement("div");
    summaryEl.className = "adb-diff-summary";
    const stats = [
      { label: "仅源库存在", val: s.onlyInSource, color: s.onlyInSource > 0 ? "#dc2626" : undefined },
      { label: "仅目标库存在", val: s.onlyInTarget, color: s.onlyInTarget > 0 ? "#059669" : undefined },
      { label: "结构差异表", val: s.modified, color: s.modified > 0 ? "#d97706" : undefined },
      { label: "结构一致表", val: s.identical, color: undefined },
    ];
    for (const item of stats) {
      const box = document.createElement("div");
      box.className = "adb-diff-stat";
      const v = document.createElement("div");
      v.className = "adb-diff-stat-val";
      v.textContent = String(item.val);
      if (item.color) v.style.color = item.color;
      const l = document.createElement("div");
      l.className = "adb-diff-stat-lbl";
      l.textContent = item.label;
      box.append(v, l);
      summaryEl.appendChild(box);
    }
    resultHost.appendChild(summaryEl);

    if (s.onlyInSource === 0 && s.onlyInTarget === 0 && s.modified === 0) {
      resultHost.appendChild(createAlert({
        type: "success",
        title: "两个数据库表结构完全一致",
        description: `共比对 ${s.identical} 张表，未发现任何字段或索引差异。`,
      }).el);
      return;
    }

    const sec = document.createElement("div");
    sec.className = "adb-diff-section";

    for (const t of diffResult.onlyInSource) {
      const card = document.createElement("div");
      card.className = "adb-diff-item";
      const line = document.createElement("div");
      line.className = "adb-diff-line adb-diff-line--del";
      line.textContent = `- [仅源库存在] ${t.table} (${t.kind}, ${t.columns} 列)`;
      card.appendChild(line);
      sec.appendChild(card);
    }

    for (const t of diffResult.onlyInTarget) {
      const card = document.createElement("div");
      card.className = "adb-diff-item";
      const line = document.createElement("div");
      line.className = "adb-diff-line adb-diff-line--add";
      line.textContent = `+ [仅目标库存在] ${t.table} (${t.kind}, ${t.columns} 列)`;
      card.appendChild(line);
      sec.appendChild(card);
    }

    for (const m of diffResult.modified) {
      const card = document.createElement("div");
      card.className = "adb-diff-item";
      const head = document.createElement("strong");
      head.style.fontSize = "13px";
      head.textContent = `~ 表结构差异: ${m.table}`;
      card.appendChild(head);

      for (const c of m.addedColumns) {
        const d = document.createElement("div");
        d.className = "adb-diff-line adb-diff-line--add";
        d.textContent = `+ 列 ${c.name} (${c.type || "?"})`;
        card.appendChild(d);
      }
      for (const c of m.removedColumns) {
        const d = document.createElement("div");
        d.className = "adb-diff-line adb-diff-line--del";
        d.textContent = `- 列 ${c.name} (${c.type || "?"})`;
        card.appendChild(d);
      }
      for (const c of m.changedColumns) {
        const d = document.createElement("div");
        d.className = "adb-diff-line adb-diff-line--chg";
        d.textContent = `~ 列 ${c.name}: ${c.fromType}(null=${c.fromNullable},pk=${c.fromPk}) -> ${c.toType}(null=${c.toNullable},pk=${c.toPk})`;
        card.appendChild(d);
      }
      for (const idx of m.addedIndexes) {
        const d = document.createElement("div");
        d.className = "adb-diff-line adb-diff-line--add";
        d.textContent = `+ 索引 ${idx}`;
        card.appendChild(d);
      }
      for (const idx of m.removedIndexes) {
        const d = document.createElement("div");
        d.className = "adb-diff-line adb-diff-line--del";
        d.textContent = `- 索引 ${idx}`;
        card.appendChild(d);
      }
      sec.appendChild(card);
    }

    resultHost.appendChild(sec);
  };

  const renderControls = () => {
    controlsHost.innerHTML = "";
    const connOptions = conns.map((c) => ({ value: c.id, label: `${c.name} (${c.type.toUpperCase()})` }));

    const makeField = (label: string, el: HTMLElement) => {
      const f = document.createElement("div");
      f.className = "adb-field";
      const l = document.createElement("label");
      l.textContent = label;
      f.append(l, el);
      return f;
    };

    const srcConnSel = createSelect({
      fullWidth: true,
      value: srcConnId,
      options: connOptions,
      onChange: async (v) => {
        srcConnId = v;
        srcDbs = await loadDbList(srcConnId);
        srcDb = srcDbs[0]?.name || "";
        renderControls();
      },
    });
    const srcDbSel = createSelect({
      fullWidth: true,
      value: srcDb,
      options: srcDbs.length > 0 ? srcDbs.map((d) => ({ value: d.name, label: d.name })) : [{ value: "", label: "默认数据库" }],
      onChange: (v) => { srcDb = v; },
    });

    const tgtConnSel = createSelect({
      fullWidth: true,
      value: tgtConnId,
      options: connOptions,
      onChange: async (v) => {
        tgtConnId = v;
        tgtDbs = await loadDbList(tgtConnId);
        tgtDb = tgtDbs.find((d) => d.name !== srcDb)?.name || tgtDbs[0]?.name || "";
        renderControls();
      },
    });
    const tgtDbSel = createSelect({
      fullWidth: true,
      value: tgtDb,
      options: tgtDbs.length > 0 ? tgtDbs.map((d) => ({ value: d.name, label: d.name })) : [{ value: "", label: "默认数据库" }],
      onChange: (v) => { tgtDb = v; },
    });

    controlsHost.append(
      makeField("源连接 (Source)", srcConnSel.el),
      makeField("目标连接 (Target)", tgtConnSel.el),
      makeField("源数据库", srcDbSel.el),
      makeField("目标数据库", tgtDbSel.el),
    );
  };

  const runDiff = async () => {
    loading = true;
    errorMsg = "";
    diffResult = null;
    renderResult();
    diffBtn.setLoading(true, "比对中...");
    try {
      diffResult = await apiRequest<DbSchemaDiffResult>("POST", "/api/db/schema-diff", {
        sourceConnection: srcConnId,
        sourceDatabase: srcDb || undefined,
        targetConnection: tgtConnId,
        targetDatabase: tgtDb || undefined,
      });
      copyJsonBtn.el.disabled = false;
    } catch (err) {
      errorMsg = (err as Error).message;
    } finally {
      loading = false;
      diffBtn.setLoading(false, "开始对比");
      renderResult();
    }
  };

  const footer = document.createElement("div");
  footer.style.display = "flex";
  footer.style.gap = "8px";
  const closeBtn = createButton({ label: "关闭", variant: "secondary", size: "sm", onClick: () => modal.close() });
  const copyJsonBtn = createButton({
    label: "复制 Diff JSON",
    variant: "soft",
    size: "sm",
    icon: "code-2",
    disabled: true,
    onClick: () => { if (diffResult) void copyText(JSON.stringify(diffResult, null, 2), "Schema Diff"); },
  });
  const diffBtn = createButton({
    label: "开始对比",
    variant: "primary",
    size: "sm",
    icon: "layers",
    onClick: () => void runDiff(),
  });
  footer.append(closeBtn.el, copyJsonBtn.el, diffBtn.el);

  const modal = createModal({
    title: "跨库结构对比 (Schema Diff)",
    content: wrap,
    footer,
  });
  renderControls();
  renderResult();
  modal.open();

  void Promise.all([loadDbList(srcConnId), loadDbList(tgtConnId)]).then(([sList, tList]) => {
    srcDbs = sList;
    tgtDbs = tList;
    if (!srcDb || !srcDbs.some((d) => d.name === srcDb)) srcDb = srcDbs[0]?.name || "";
    tgtDb = tgtDbs.find((d) => tgtConnId !== srcConnId || d.name !== srcDb)?.name || tgtDbs[0]?.name || "";
    renderControls();
  });
}
