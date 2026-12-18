import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawn } from "node:child_process";
import { DatabaseSync } from "node:sqlite";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { chromium } = require("d:/Mygit/hanami-monitor/node_modules/playwright-core");

function findBrowserExecutable() {
  const candidates = [
    "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
    "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
  ];
  for (const p of candidates) {
    if (fs.existsSync(p)) return p;
  }
  throw new Error("未找到本地 Chrome / Edge 可执行文件");
}

const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), "agy-db-e2e-data-"));
const runtimeDir = fs.mkdtempSync(path.join(os.tmpdir(), "agy-db-e2e-run-"));
const dbPath = path.join(dataDir, "e2e.db");

const db = new DatabaseSync(dbPath);
db.exec(`
  CREATE TABLE users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    role TEXT,
    phone TEXT,
    score INTEGER
  );
  INSERT INTO users (name, role, phone, score) VALUES
    ('Alice', 'admin', '13800138000', 98),
    ('Bob', NULL, '13911112222', 75),
    ('Charlie', 'viewer', '13799998888', 88);
`);
db.close();

fs.cpSync(path.resolve("sidecars/db-panel"), path.join(runtimeDir, "db-panel"), {
  recursive: true,
  filter: (src) => !src.endsWith("port.json"),
});
fs.symlinkSync(path.resolve("node_modules"), path.join(runtimeDir, "node_modules"), "junction");

const srv = spawn(process.execPath, [path.join(runtimeDir, "db-panel", "server.mjs")], {
  env: { ...process.env, AGY_DB_PORT: "0", AGY_DB_DATA_DIR: dataDir },
  stdio: ["ignore", "pipe", "pipe"],
});

const portFile = path.join(runtimeDir, "db-panel", "port.json");
let browser;

try {
  const info = await new Promise((resolve, reject) => {
    const dl = setTimeout(() => reject(new Error("server startup timeout")), 6000);
    const it = setInterval(() => {
      if (fs.existsSync(portFile)) {
        try {
          const p = JSON.parse(fs.readFileSync(portFile, "utf8"));
          if (p.port && p.token) { clearInterval(it); clearTimeout(dl); resolve(p); }
        } catch {}
      }
    }, 40);
  });

  const panelSource = fs.readFileSync(path.resolve("sidecars/db-panel/panel.js"), "utf8");
  browser = await chromium.launch({
    executablePath: findBrowserExecutable(),
    headless: true,
    args: ["--disable-features=LocalNetworkAccessChecks"],
  });

  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(msg.text());
  });

  await page.route("http://127.0.0.1/**", (route) =>
    route.fulfill({
      contentType: "text/html",
      body: `<!doctype html>
        <html>
          <head><meta charset="utf-8"><title>Antigravity</title></head>
          <body class="theme-dark">
            <div id="app">
              <aside id="sidebar">
                <nav data-testid="sidebar-navigation-items">
                  <a href="/customizations">Plugins</a>
                  <button id="__agy_ssh_item__" type="button">SSH 管理</button>
                </nav>
              </aside>
              <main>Host Workspace</main>
            </div>
          </body>
        </html>`,
    }),
  );
  await page.goto("http://127.0.0.1/");

  const injectExpr = `window.__AGY_DB_PORT__ = ${info.port}; window.__AGY_DB_TOKEN__ = ${JSON.stringify(info.token)};\n${panelSource}`;
  const firstResult = await page.evaluate(injectExpr);
  assert.equal(firstResult, "injected");

  // 确认挂载在 Plugins 和兄弟插件之后（不抢第一个槽位）
  const navOrder = await page.evaluate(() => {
    const nav = document.querySelector('[data-testid="sidebar-navigation-items"]');
    return [...nav.children].map((el) => el.id || el.getAttribute("href"));
  });
  assert.deepEqual(navOrder, ["/customizations", "__agy_ssh_item__", "__agy_db_item__"]);

  // 二次注入返回 already-injected
  const secondResult = await page.evaluate(injectExpr);
  assert.equal(secondResult, "already-injected");

  // 模拟 React 重绘移除菜单项，验证 MutationObserver 自动重挂载
  await page.evaluate(() => document.getElementById("__agy_db_item__").remove());
  await page.locator("#__agy_db_item__").waitFor({ timeout: 3000 });

  // 点击侧边栏菜单打开 Richuff UI 工作区
  await page.locator("#__agy_db_item__").click();
  await page.locator("#__agy_db_root__.is-open").waitFor();

  // 点击「SQLite 文件」预设按钮打开 Richuff UI 模态框
  await page.getByRole("button", { name: "SQLite 文件" }).click();
  await page.locator(".rui-modal").waitFor();

  const modal = page.locator(".rui-modal");
  await modal.getByPlaceholder("例如：本地业务库 / 测试 Redis").fill("e2e-sqlite");
  await modal.getByPlaceholder("例如：D:\\data\\app.db").fill(dbPath);

  // 测试连接
  await modal.getByRole("button", { name: "测试连接" }).click();
  try {
    await modal.locator(".rui-alert--success").waitFor({ timeout: 5000 });
  } catch (err) {
    const html = await modal.innerHTML().catch(() => "");
    console.error("DIAGNOSTIC modal HTML:", html);
    console.error("DIAGNOSTIC errors:", errors);
    throw err;
  }

  // 保存连接并自动加载表与数据
  await modal.getByRole("button", { name: "保存连接" }).click();
  await page.locator(".adb-table-item", { hasText: "users" }).waitFor({ timeout: 5000 });
  await page.locator(".rui-table tbody tr").first().waitFor({ timeout: 5000 });

  const rowCount = await page.locator(".rui-table tbody tr").count();
  assert.equal(rowCount, 3);
  assert.equal(await page.locator(".adb-null-chip").count(), 1);

  // 验证敏感列自动脱敏（phone 显示为 138••••00）与一键切换「原文」
  assert.match(await page.locator(".rui-table tbody").textContent(), /138••••00/);
  await page.getByRole("button", { name: /脱敏\(1\)/ }).click();
  await page.waitForFunction(() => document.querySelector(".rui-table tbody")?.textContent?.includes("13800138000"));
  await page.getByRole("button", { name: "原文" }).click();
  await page.waitForFunction(() => document.querySelector(".rui-table tbody")?.textContent?.includes("138••••00"));

  // 验证固定首列开关与列显隐选择器
  await page.getByRole("button", { name: "固定首列" }).click();
  assert.ok(await page.locator(".rui-table th.adb-sticky-col").count() >= 1);
  await page.getByRole("button", { name: "列", exact: true }).click();
  await page.locator("#__agy_db_col_picker__").waitFor();
  await page.locator("#__agy_db_col_picker__ label", { hasText: "role" }).click();
  await page.waitForFunction(() => !Array.from(document.querySelectorAll(".rui-table thead th")).some((th) => th.textContent?.includes("role")));
  await page.locator("#__agy_db_col_picker__").getByRole("button", { name: "全选/重置" }).click();
  await page.waitForFunction(() => Array.from(document.querySelectorAll(".rui-table thead th")).some((th) => th.textContent?.includes("role")));

  // 关闭只读模式并验证可视化 CRUD（新增行 -> 双击单元格行内编辑 -> 勾选删除）
  await page.getByRole("button", { name: "编辑", exact: true }).click();
  await page.locator(".rui-modal").waitFor();
  await page.locator(".rui-modal label", { hasText: "只读保护模式" }).click();
  await page.locator(".rui-modal").getByRole("button", { name: "保存修改" }).click();
  await page.waitForFunction(() => !document.querySelector(".rui-modal"));
  await page.locator(".rui-table tbody tr").first().waitFor({ timeout: 5000 });

  await page.getByRole("button", { name: "新增行" }).click();
  await page.locator(".rui-modal").waitFor();
  const insModal = page.locator(".rui-modal");
  await insModal.locator(".adb-field", { hasText: "name" }).locator("input.rui-input").fill("Dave");
  await insModal.locator(".adb-field", { hasText: "score" }).locator("input.rui-input").fill("66");
  await insModal.getByRole("button", { name: "确认新增" }).click();
  await page.waitForFunction(() => document.querySelectorAll(".rui-table tbody tr").length === 4);

  // 双击 Dave 的 score 单元格（第 4 行最后一列）行内修改为 77
  const daveScoreCell = page.locator(".rui-table tbody tr").nth(3).locator("td").last();
  await daveScoreCell.dblclick();
  await daveScoreCell.locator("input.adb-inline-input").fill("77");
  await daveScoreCell.locator("input.adb-inline-input").press("Enter");
  await page.waitForFunction(() => document.querySelectorAll(".rui-table tbody tr")[3]?.textContent?.includes("77"));

  // 勾选第 4 行并批量删除
  await page.locator(".rui-table tbody tr").nth(3).locator("td.adb-check-col input[type='checkbox']").check();
  await page.getByRole("button", { name: /删除 \(1\)/ }).click();
  await page.getByRole("button", { name: "确认删除" }).waitFor({ timeout: 5000 });
  await page.getByRole("button", { name: "确认删除" }).click();
  await page.waitForFunction(() => document.querySelectorAll(".rui-table tbody tr").length === 3);

  // 点击表头字段名应自动填入 WHERE 输入框而不触发排序
  await page.locator('.rui-table thead th .th-label[data-col-insert="true"]', { hasText: "name" }).click();
  const whereVal = await page.getByPlaceholder("WHERE 条件（如 id > 10）").inputValue();
  assert.equal(whereVal, "name ");

  // 输入错误 WHERE 条件应内联报错，但工具栏与重置按钮保持可用
  await page.getByPlaceholder("WHERE 条件（如 id > 10）").fill("no_such_col = 1");
  await page.getByRole("button", { name: "查询", exact: true }).click();
  await page.locator(".rui-alert--error").waitFor({ timeout: 5000 });
  assert.equal(await page.getByPlaceholder("WHERE 条件（如 id > 10）").isVisible(), true);
  assert.equal(errors.length, 1);
  assert.match(errors[0], /500/);
  errors.length = 0;
  await page.getByRole("button", { name: "重置" }).click();
  await page.waitForFunction(() => !document.querySelector(".rui-alert--error"));

  // 点击第一行弹出 Richuff UI 右侧详情抽屉
  await page.locator(".rui-table tbody tr").first().click();
  await page.locator(".rui-drawer").waitFor();
  assert.match(await page.locator(".rui-drawer__title").textContent(), /users/);
  await page.keyboard.press("Escape");
  await page.waitForFunction(() => !document.querySelector(".rui-drawer"));

  // 切换到「结构与索引」标签页，验证 DDL 查看与可视化改表（新增字段 -> 修改字段名与类型 -> 删除字段）
  await page.getByRole("tab", { name: "结构与索引" }).click();
  await page.locator(".rui-descriptions").waitFor();
  assert.match(await page.locator(".adb-code-pre").textContent(), /CREATE TABLE users/);

  await page.getByRole("button", { name: "新增字段" }).click();
  await page.locator(".rui-modal").waitFor();
  const addColModal = page.locator(".rui-modal");
  await addColModal.getByPlaceholder("如 status / extra_info").fill("nick");
  await addColModal.getByRole("button", { name: "INTEGER" }).click();
  await addColModal.getByRole("button", { name: "确认新增字段" }).click();
  await page.waitForFunction(() => !document.querySelector(".rui-modal"));
  await page.locator(".rui-table tbody tr", { hasText: "nick" }).waitFor({ timeout: 5000 });

  const nickRow = page.locator(".rui-table tbody tr", { hasText: "nick" });
  await nickRow.getByRole("button", { name: "修改" }).click();
  await page.locator(".rui-modal").waitFor();
  const modColModal = page.locator(".rui-modal");
  await modColModal.getByPlaceholder("如 status / extra_info").fill("nickname");
  await modColModal.getByRole("button", { name: "TEXT" }).click();
  await modColModal.getByRole("button", { name: "确认修改字段" }).click();
  await page.waitForFunction(() => !document.querySelector(".rui-modal"));
  await page.locator(".rui-table tbody tr", { hasText: "nickname" }).waitFor({ timeout: 5000 });

  const nicknameRow = page.locator(".rui-table tbody tr", { hasText: "nickname" });
  await nicknameRow.locator("button").last().click();
  await page.getByRole("button", { name: "确认删除" }).waitFor({ timeout: 5000 });
  await page.getByRole("button", { name: "确认删除" }).click();
  await page.waitForFunction(() => !document.body.textContent?.includes("nickname"));

  // 切换到「查询控制台」验证多标签、SQL 格式化、EXPLAIN 执行计划与只读 SQL
  await page.getByRole("tab", { name: "查询控制台" }).click();
  await page.getByRole("button", { name: "新建查询" }).click();
  assert.equal(await page.locator(".adb-qtab").count(), 2);

  await page.locator(".adb-sql-textarea").fill("select count(*) as total, max(score) as top_score from users where score > 50");
  await page.getByRole("button", { name: "格式化" }).click();
  const formattedSql = await page.locator(".adb-sql-textarea").inputValue();
  assert.match(formattedSql, /SELECT[\s\S]*\nFROM users\nWHERE score > 50/);

  await page.getByRole("button", { name: "执行计划" }).click();
  await page.locator(".rui-alert--warning").waitFor({ timeout: 5000 });
  assert.match(await page.locator(".rui-alert--warning").textContent(), /全表扫描|SCAN/);

  await page.getByRole("button", { name: /执行 \(Ctrl\+Enter\)/ }).click();
  await page.locator(".adb-grid-box .rui-table tbody tr").waitFor({ timeout: 5000 });
  assert.match(await page.locator(".adb-grid-box .rui-table tbody").textContent(), /98/);

  // 测试顶栏「DDL」整库导出与「结构对比」弹窗
  await page.getByRole("button", { name: "DDL", exact: true }).click();
  await page.locator(".rui-modal .adb-code-pre").waitFor({ timeout: 5000 });
  assert.match(await page.locator(".rui-modal .adb-code-pre").textContent(), /CREATE TABLE "?users"?/);
  await page.locator(".rui-modal").getByRole("button", { name: "关闭", exact: true }).click();
  await page.waitForFunction(() => !document.querySelector(".rui-modal"));

  await page.getByRole("button", { name: "结构对比" }).click();
  await page.locator(".rui-modal").waitFor({ timeout: 5000 });
  await page.locator(".rui-modal").getByRole("button", { name: "开始对比" }).click();
  await page.locator(".rui-modal .adb-diff-summary").waitFor({ timeout: 5000 });
  await page.locator(".rui-modal").getByRole("button", { name: "关闭", exact: true }).click();
  await page.waitForFunction(() => !document.querySelector(".rui-modal"));

  // 切换到「历史记录」验证记录留存
  await page.getByRole("tab", { name: "历史记录" }).click();
  await page.locator(".adb-history-item").first().waitFor();
  assert.match(await page.locator(".adb-history-sql").first().textContent(), /MAX\(score\)/i);

  // 点击左侧表项右侧三点菜单，测试「生成查询语句」集成操作
  const usersMore = page.locator('.adb-table-item[data-table-name="users"] .adb-table-item__more');
  await usersMore.click();
  await page.locator(".rui-dropdown-menu").waitFor();
  await page.locator(".rui-dropdown-menu__item", { hasText: "生成查询语句" }).click();
  assert.match(await page.locator(".adb-sql-textarea").inputValue(), /SELECT \* FROM "users" LIMIT 50/);

  assert.deepEqual(errors, []);
  console.log(JSON.stringify({ ok: true, navOrder, rowCount, errors: 0 }));
} finally {
  if (browser) await browser.close();
  if (srv.exitCode === null) srv.kill("SIGTERM");
  await new Promise((r) => srv.once("exit", r));
  fs.rmSync(dataDir, { recursive: true, force: true });
  fs.rmSync(runtimeDir, { recursive: true, force: true });
}
