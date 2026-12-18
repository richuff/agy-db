import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

test("built panel.js includes Richuff UI styles, PANEL_VERSION, and sidebar plugin menu mount", () => {
  const panelPath = path.resolve("sidecars/db-panel/panel.js");
  const mainPath = path.resolve("sidecars/db-panel/main.mjs");
  assert.equal(fs.existsSync(panelPath), true);

  const panel = fs.readFileSync(panelPath, "utf8");
  const main = fs.readFileSync(mainPath, "utf8");

  const verMatch = panel.match(/PANEL_VERSION\s*=\s*["']([^"']+)["']/);
  assert.ok(verMatch, "main.mjs must be able to detect PANEL_VERSION");
  assert.match(main, /__agy_db_ver/);
  assert.match(main, /__agy_db_item__/);

  // Richuff UI 设计令牌与核心组件样式
  assert.match(panel, /--rui-brand-primary/);
  assert.match(panel, /\.rui-table/);
  assert.match(panel, /\.rui-card/);
  assert.match(panel, /\.rui-btn/);
  assert.match(panel, /\.rui-modal/);
  assert.match(panel, /\.rui-drawer/);

  // 挂载到 Antigravity 左侧栏 Customizations / Plugins 下方
  assert.match(panel, /\[data-testid="sidebar-navigation-items"\]/);
  assert.match(panel, /a\[href="\/customizations"\]/);
  assert.match(panel, /__agy_db_item__/);
  assert.match(panel, /__agy_db_open/);
  assert.match(panel, /__agy_db_cleanup/);
});
