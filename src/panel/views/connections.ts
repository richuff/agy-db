/**
 * connections.ts — 新建/编辑数据库连接模态框（含本地 SQLite 目录扫描与实时测试）
 */
import {
  createAlert,
  createButton,
  createInput,
  createModal,
  createSelect,
  createSwitch,
  toast,
} from "richuff-ui/vanilla";
import { apiRequest, type DbConnection, type DbDriverType, type SshServerSummary } from "../api";
import { DRIVER_META, formatBytes } from "../utils";

export function openConnectionModal(opts: {
  editing?: DbConnection | null;
  presetType?: DbDriverType;
  onSaved: (saved: DbConnection, allConnections: DbConnection[]) => void;
}): void {
  const editing = opts.editing || null;
  let driverType: DbDriverType = editing?.type || opts.presetType || "sqlite";
  let useUriMode = Boolean(editing?.hasUri && !editing?.host);
  let sslEnabled = Boolean(editing?.ssl);
  let readOnlyEnabled = editing ? editing.readOnly !== false : true;
  let maskSensitiveEnabled = editing ? editing.maskSensitive !== false : true;

  // SSH 隧道配置
  const origTunnel = editing?.sshTunnel;
  let sshEnabled = Boolean(origTunnel?.enabled);
  let sshAgyServer = origTunnel?.agySshServer || "";
  let sshHost = origTunnel?.host || "";
  let sshPort = String(origTunnel?.port || 22);
  let sshUser = origTunnel?.username || "";
  let sshPassword = "";
  let sshKeyPath = origTunnel?.privateKeyPath || "";
  let sshPassphrase = "";
  let agySshServers: SshServerSummary[] = [];
  let sshServersLoaded = false;

  const formWrap = document.createElement("div");
  formWrap.className = "adb-portal-scope";
  formWrap.style.display = "flex";
  formWrap.style.flexDirection = "column";
  formWrap.style.gap = "12px";

  const statusHost = document.createElement("div");
  const fieldsHost = document.createElement("div");
  fieldsHost.className = "adb-form-grid";
  const scanHost = document.createElement("div");

  let nameVal = editing?.name || "";
  let groupVal = editing?.group || "默认";
  let hostVal = editing?.host || "127.0.0.1";
  let portVal = String(editing?.port || DRIVER_META[driverType].defaultPort || "");
  let userVal = editing?.user || (driverType === "postgres" ? "postgres" : driverType === "mysql" ? "root" : "");
  let passwordVal = "";
  let dbVal = editing?.database || (driverType === "redis" ? "0" : driverType === "postgres" ? "postgres" : "");
  let filePathVal = editing?.filePath || "";
  let authSourceVal = editing?.authSource || "";
  let uriVal = "";

  const setStatusAlert = (type: "info" | "success" | "error", title: string, desc = "") => {
    statusHost.innerHTML = "";
    statusHost.appendChild(createAlert({ type, title, description: desc }).el);
  };

  const renderFormFields = () => {
    fieldsHost.innerHTML = "";
    scanHost.innerHTML = "";

    // 1. 数据库类型
    const typeField = document.createElement("div");
    typeField.className = "adb-field";
    const typeLbl = document.createElement("label");
    typeLbl.textContent = "数据库类型";
    const typeSel = createSelect({
      fullWidth: true,
      searchable: false,
      value: driverType,
      options: [
        { value: "sqlite", label: "SQLite（本地文件）" },
        { value: "mysql", label: "MySQL / MariaDB" },
        { value: "postgres", label: "PostgreSQL" },
        { value: "mongodb", label: "MongoDB" },
        { value: "redis", label: "Redis" },
      ],
      onChange: (next) => {
        const nextType = next as DbDriverType;
        driverType = nextType;
        if (!editing) {
          portVal = DRIVER_META[nextType].defaultPort ? String(DRIVER_META[nextType].defaultPort) : "";
          if (nextType === "postgres" && (!userVal || userVal === "root")) userVal = "postgres";
          if (nextType === "mysql" && (!userVal || userVal === "postgres")) userVal = "root";
          if (nextType === "redis" && !dbVal) dbVal = "0";
          if (nextType === "postgres" && !dbVal) dbVal = "postgres";
        }
        renderFormFields();
      },
    });
    typeField.append(typeLbl, typeSel.el);
    fieldsHost.appendChild(typeField);

    // 2. 连接名称
    const nameField = document.createElement("div");
    nameField.className = "adb-field";
    const nameLbl = document.createElement("label");
    nameLbl.textContent = "连接名称";
    const nameInput = createInput({
      value: nameVal,
      placeholder: "例如：本地业务库 / 测试 Redis",
      onInput: (v) => { nameVal = v; },
    });
    nameField.append(nameLbl, nameInput.el);
    fieldsHost.appendChild(nameField);

    if (driverType === "sqlite") {
      const pathField = document.createElement("div");
      pathField.className = "adb-field adb-field--full";
      const pathLbl = document.createElement("label");
      pathLbl.textContent = "SQLite 文件路径";
      const row = document.createElement("div");
      row.style.display = "flex";
      row.style.gap = "8px";
      const pathInput = createInput({
        value: filePathVal,
        placeholder: "例如：D:\\data\\app.db",
        onInput: (v) => { filePathVal = v; },
      });
      pathInput.el.style.flex = "1";

      const scanBtn = createButton({
        label: "扫描本地文件",
        variant: "soft",
        size: "sm",
        icon: "search",
        onClick: async () => {
          scanBtn.setLoading(true, "扫描中...");
          try {
            const dir = filePathVal && !/\.(db|sqlite|sqlite3|db3)$/i.test(filePathVal)
              ? filePathVal
              : undefined;
            const res = await apiRequest<{ ok: boolean; files: Array<{ name: string; filePath: string; sizeBytes: number }> }>(
              "POST",
              "/api/connections/scan-sqlite",
              { dir },
            );
            scanHost.innerHTML = "";
            if (!res.files || res.files.length === 0) {
              scanHost.appendChild(createAlert({
                type: "info",
                title: "未扫描到 .db / .sqlite 文件",
                description: "可直接在上方输入框填入完整路径，或先在路径框填入父目录再点击扫描。",
              }).el);
              return;
            }
            const list = document.createElement("div");
            list.className = "adb-scan-list";
            for (const f of res.files) {
              const item = document.createElement("div");
              item.className = "adb-scan-item";
              const left = document.createElement("div");
              left.style.minWidth = "0";
              const n = document.createElement("div");
              n.style.fontWeight = "600";
              n.style.fontSize = "12.5px";
              n.textContent = f.name;
              const p = document.createElement("div");
              p.style.fontSize = "11px";
              p.style.fontFamily = "var(--rui-font-mono)";
              p.style.color = "var(--rui-text-muted)";
              p.style.overflow = "hidden";
              p.style.textOverflow = "ellipsis";
              p.textContent = f.filePath;
              left.append(n, p);

              const sz = document.createElement("span");
              sz.style.fontSize = "11.5px";
              sz.style.color = "var(--rui-text-muted)";
              sz.textContent = formatBytes(f.sizeBytes);

              item.append(left, sz);
              item.addEventListener("click", () => {
                filePathVal = f.filePath;
                pathInput.setValue(f.filePath);
                if (!nameVal) {
                  nameVal = f.name.replace(/\.(db|sqlite|sqlite3|db3)$/i, "");
                  nameInput.setValue(nameVal);
                }
                scanHost.innerHTML = "";
              });
              list.appendChild(item);
            }
            scanHost.appendChild(list);
          } catch (err) {
            toast.error((err as Error).message);
          } finally {
            scanBtn.setLoading(false, "扫描本地文件");
          }
        },
      });
      row.append(pathInput.el, scanBtn.el);
      pathField.append(pathLbl, row);
      fieldsHost.appendChild(pathField);
    } else {
      // URI vs 主机端口切换
      const modeRow = document.createElement("div");
      modeRow.className = "adb-field adb-field--full";
      const uriSwitch = createSwitch({
        checked: useUriMode,
        label: "使用连接 URI（Connection String）",
        onChange: (checked) => {
          useUriMode = checked;
          renderFormFields();
        },
      });
      modeRow.appendChild(uriSwitch.el);
      fieldsHost.appendChild(modeRow);

      if (useUriMode) {
        const uriField = document.createElement("div");
        uriField.className = "adb-field adb-field--full";
        const uriLbl = document.createElement("label");
        uriLbl.textContent = editing?.hasUri ? "连接 URI（留空保持已保存凭据不变）" : "连接 URI";
        const uriInput = createInput({
          value: uriVal,
          placeholder: editing?.uriMasked || `${driverType}://user:password@127.0.0.1:${DRIVER_META[driverType].defaultPort}`,
          onInput: (v) => { uriVal = v; },
        });
        uriField.append(uriLbl, uriInput.el);
        fieldsHost.appendChild(uriField);
      } else {
        const addField = (label: string, val: string, placeholder: string, onInput: (v: string) => void, inputType = "text", full = false) => {
          const f = document.createElement("div");
          f.className = full ? "adb-field adb-field--full" : "adb-field";
          const l = document.createElement("label");
          l.textContent = label;
          const inp = createInput({ value: val, placeholder, type: inputType, onInput });
          f.append(l, inp.el);
          fieldsHost.appendChild(f);
        };

        addField("主机地址", hostVal, "127.0.0.1", (v) => { hostVal = v; });
        addField("端口", portVal, String(DRIVER_META[driverType].defaultPort), (v) => { portVal = v; });
        addField(
          driverType === "redis" ? "用户名（可选，Redis 6+ ACL）" : "用户名",
          userVal,
          driverType === "mongodb" ? "可选" : "用户名",
          (v) => { userVal = v; },
        );
        addField(
          editing?.hasPassword ? "密码（留空保持已保存密码）" : "密码",
          passwordVal,
          editing?.hasPassword ? "••••••••（已加密保存）" : "可选",
          (v) => { passwordVal = v; },
          "password",
        );
        addField(
          driverType === "redis" ? "DB 索引 (0-15)" : "默认数据库",
          dbVal,
          driverType === "redis" ? "0" : driverType === "mongodb" ? "admin / test" : "数据库名称",
          (v) => { dbVal = v; },
        );
        if (driverType === "mongodb") {
          addField("Auth Source（可选）", authSourceVal, "admin", (v) => { authSourceVal = v; });
        } else {
          addField("分组（可选）", groupVal, "默认", (v) => { groupVal = v; });
        }
      }

      const sslRow = document.createElement("div");
      sslRow.className = "adb-field adb-field--full";
      sslRow.appendChild(createSwitch({
        checked: sslEnabled,
        label: "启用 SSL / TLS 加密连接",
        onChange: (v) => { sslEnabled = v; },
      }).el);
      fieldsHost.appendChild(sslRow);

      // SSH 隧道开关与配置
      const sshRow = document.createElement("div");
      sshRow.className = "adb-field adb-field--full";
      sshRow.appendChild(createSwitch({
        checked: sshEnabled,
        label: "通过 SSH 隧道转发（复用 agy-ssh 服务器或自定义 SSH 跳板机）",
        onChange: (v) => {
          sshEnabled = v;
          renderFormFields();
        },
      }).el);
      fieldsHost.appendChild(sshRow);

      if (sshEnabled) {
        const tBox = document.createElement("div");
        tBox.className = "adb-tunnel-box";

        const srvField = document.createElement("div");
        srvField.className = "adb-field adb-field--full";
        const srvLbl = document.createElement("label");
        srvLbl.textContent = "SSH 跳板来源";
        const srvOpts = [
          { value: "", label: "自定义 SSH 跳板机（手动填写主机与凭据）" },
          ...agySshServers.map((s) => ({
            value: s.name,
            label: `[agy-ssh] ${s.name} (${s.user ? `${s.user}@` : ""}${s.hostname}:${s.port})`,
          })),
        ];
        const srvSel = createSelect({
          fullWidth: true,
          searchable: agySshServers.length > 5,
          value: sshAgyServer,
          options: srvOpts,
          onChange: (val) => {
            sshAgyServer = val;
            renderFormFields();
          },
        });
        srvField.append(srvLbl, srvSel.el);
        tBox.appendChild(srvField);

        if (sshAgyServer) {
          const tip = document.createElement("div");
          tip.className = "adb-field adb-field--full";
          tip.style.fontSize = "12px";
          tip.style.color = "var(--rui-text-muted)";
          tip.textContent = `连接时将自动复用 ~/.agy-ssh 中「${sshAgyServer}」的服务器配置与加密凭据，建立本地随机端口安全转发。`;
          tBox.appendChild(tip);
        } else {
          const addSshField = (label: string, val: string, placeholder: string, onInput: (v: string) => void, inputType = "text", full = false) => {
            const f = document.createElement("div");
            f.className = full ? "adb-field adb-field--full" : "adb-field";
            const l = document.createElement("label");
            l.textContent = label;
            const inp = createInput({ value: val, placeholder, type: inputType, onInput });
            f.append(l, inp.el);
            tBox.appendChild(f);
          };
          addSshField("SSH 跳板主机", sshHost, "如 10.0.0.10 或 bastion.example.com", (v) => { sshHost = v; });
          addSshField("SSH 端口", sshPort, "22", (v) => { sshPort = v; });
          addSshField("SSH 用户名", sshUser, "root / ubuntu", (v) => { sshUser = v; });
          addSshField(
            origTunnel?.hasPassword ? "SSH 密码（留空保持已保存）" : "SSH 密码（与私钥二选一）",
            sshPassword,
            origTunnel?.hasPassword ? "••••••••（已加密保存）" : "可选",
            (v) => { sshPassword = v; },
            "password",
          );
          addSshField("私钥路径（可选）", sshKeyPath, "~/.ssh/id_ed25519", (v) => { sshKeyPath = v; });
          addSshField(
            origTunnel?.hasPassphrase ? "私钥口令（留空保持已保存）" : "私钥口令（可选）",
            sshPassphrase,
            "无口令可留空",
            (v) => { sshPassphrase = v; },
            "password",
          );
        }
        fieldsHost.appendChild(tBox);
      }
    }

    // 只读保护开关
    const roRow = document.createElement("div");
    roRow.className = "adb-field adb-field--full";
    roRow.appendChild(createSwitch({
      checked: readOnlyEnabled,
      label: "只读保护模式（推荐：仅允许浏览与只读查询，彻底拦截写入/DDL）",
      onChange: (v) => { readOnlyEnabled = v; },
    }).el);
    fieldsHost.appendChild(roRow);

    // 敏感列自动脱敏开关
    const maskRow = document.createElement("div");
    maskRow.className = "adb-field adb-field--full";
    maskRow.appendChild(createSwitch({
      checked: maskSensitiveEnabled,
      label: "敏感列自动脱敏（自动遮蔽 password / secret / token / phone / id_card 等列，保护隐私与 AI 上下文）",
      onChange: (v) => { maskSensitiveEnabled = v; },
    }).el);
    fieldsHost.appendChild(maskRow);
  };

  renderFormFields();
  formWrap.append(statusHost, fieldsHost, scanHost);

  if (!sshServersLoaded) {
    sshServersLoaded = true;
    void apiRequest<{ ok: boolean; servers: SshServerSummary[] }>("GET", "/api/ssh-servers")
      .then((res) => {
        agySshServers = res.servers || [];
        if (sshEnabled) renderFormFields();
      })
      .catch(() => {});
  }

  const collectPayload = () => ({
    ...(editing ? { id: editing.id } : {}),
    name: nameVal.trim(),
    type: driverType,
    group: groupVal.trim() || "默认",
    host: hostVal.trim() || "127.0.0.1",
    port: portVal ? Number(portVal) : DRIVER_META[driverType].defaultPort,
    user: userVal.trim(),
    ...(passwordVal ? { password: passwordVal } : {}),
    database: dbVal.trim(),
    filePath: filePathVal.trim(),
    authSource: authSourceVal.trim(),
    ...(useUriMode && uriVal.trim() ? { uri: uriVal.trim() } : {}),
    ...(!useUriMode && editing?.hasUri ? { clearUri: true } : {}),
    ssl: sslEnabled,
    readOnly: readOnlyEnabled,
    maskSensitive: maskSensitiveEnabled,
    sshTunnel: driverType === "sqlite" || !sshEnabled
      ? { enabled: false }
      : {
          enabled: true,
          agySshServer: sshAgyServer.trim(),
          host: sshHost.trim(),
          port: Number(sshPort) || 22,
          username: sshUser.trim(),
          privateKeyPath: sshKeyPath.trim(),
          ...(sshPassword ? { password: sshPassword } : {}),
          ...(sshPassphrase ? { passphrase: sshPassphrase } : {}),
        },
  });

  const footer = document.createElement("div");
  footer.style.display = "flex";
  footer.style.alignItems = "center";
  footer.style.justifyContent = "space-between";
  footer.style.width = "100%";

  const testBtn = createButton({
    label: "测试连接",
    variant: "soft",
    size: "sm",
    icon: "zap",
    onClick: async () => {
      const payload = collectPayload();
      testBtn.setLoading(true, "测试中...");
      try {
        const res = await apiRequest<{ ok: boolean; version?: string; latencyMs?: number; summary?: string }>(
          "POST",
          "/api/connections/test",
          payload,
        );
        setStatusAlert(
          "success",
          `连接成功 (${res.latencyMs ?? 0} ms)`,
          [res.version, res.summary].filter(Boolean).join(" · "),
        );
      } catch (err) {
        setStatusAlert("error", "连接失败", (err as Error).message);
      } finally {
        testBtn.setLoading(false, "测试连接");
      }
    },
  });

  const rightBtns = document.createElement("div");
  rightBtns.style.display = "flex";
  rightBtns.style.gap = "8px";

  const cancelBtn = createButton({
    label: "取消",
    variant: "secondary",
    size: "sm",
    onClick: () => modal.close(),
  });

  const saveBtn = createButton({
    label: editing ? "保存修改" : "保存连接",
    variant: "primary",
    size: "sm",
    icon: "check",
    onClick: async () => {
      const payload = collectPayload();
      if (!payload.name) {
        setStatusAlert("error", "请填写连接名称");
        return;
      }
      if (payload.type === "sqlite" && !payload.filePath) {
        setStatusAlert("error", "请填写或扫描 SQLite 文件路径");
        return;
      }
      saveBtn.setLoading(true, "保存中...");
      try {
        const res = await apiRequest<{ ok: boolean; connection: DbConnection; connections: DbConnection[] }>(
          editing ? "PUT" : "POST",
          "/api/connections",
          payload,
        );
        toast.success(editing ? `已更新连接 "${res.connection.name}"` : `已保存连接 "${res.connection.name}"`);
        modal.close();
        opts.onSaved(res.connection, res.connections);
      } catch (err) {
        setStatusAlert("error", "保存失败", (err as Error).message);
      } finally {
        saveBtn.setLoading(false, editing ? "保存修改" : "保存连接");
      }
    },
  });

  rightBtns.append(cancelBtn.el, saveBtn.el);
  footer.append(testBtn.el, rightBtns);

  const modal = createModal({
    title: editing ? `编辑连接 · ${editing.name}` : "新建数据库连接",
    content: formWrap,
    footer,
    closeOnBackdrop: false,
  });
  modal.open();
}
