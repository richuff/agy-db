#!/usr/bin/env node
import * as esbuild from "esbuild";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, "..");

const richuffDir = process.env.RICHUFF_UI_DIR
  ? path.resolve(process.env.RICHUFF_UI_DIR)
  : path.resolve(ROOT, "..", "richuff-ui");

if (!fs.existsSync(path.join(richuffDir, "src", "styles", "richuff-ui.css"))) {
  throw new Error(`未找到 richuff-ui 源码目录: ${richuffDir}`);
}

const richuffAliasPlugin = {
  name: "richuff-ui-alias",
  setup(build) {
    build.onResolve({ filter: /^richuff-ui\/style\.css$/ }, () => ({
      path: path.join(richuffDir, "src", "styles", "richuff-ui.css"),
    }));
    build.onResolve({ filter: /^richuff-ui\/vanilla$/ }, () => ({
      path: path.join(richuffDir, "src", "vanilla", "index.ts"),
    }));
    build.onResolve({ filter: /^richuff-ui\/core\/dom$/ }, () => ({
      path: path.join(richuffDir, "src", "core", "dom.ts"),
    }));
    build.onResolve({ filter: /^richuff-ui\/icons$/ }, () => ({
      path: path.join(richuffDir, "src", "icons", "lucideRegistry.ts"),
    }));
    build.onResolve({ filter: /^richuff-ui$/ }, () => ({
      path: path.join(richuffDir, "src", "index.ts"),
    }));
  },
};

const outFile = path.join(ROOT, "sidecars", "db-panel", "panel.js");
const entryFile = path.join(ROOT, "src", "panel", "index.ts");

await esbuild.build({
  entryPoints: [entryFile],
  outfile: outFile,
  bundle: true,
  format: "iife",
  platform: "browser",
  target: ["chrome120"],
  minify: false,
  legalComments: "none",
  loader: {
    ".css": "text",
  },
  plugins: [richuffAliasPlugin],
});

const built = fs.readFileSync(outFile, "utf8");
const verMatch = built.match(/PANEL_VERSION\s*=\s*["']([^"']+)["']/);
if (!verMatch) {
  throw new Error("构建产物 panel.js 缺少可探测的 PANEL_VERSION 字面量");
}
const wrapped = `(() => {\n${built}\nreturn window.__agy_db_inject_status__ || "injected";\n})();\n`;
fs.writeFileSync(outFile, wrapped, "utf8");
console.log(`[agy-db] panel.js 构建完成 (${(Buffer.byteLength(wrapped) / 1024).toFixed(1)} KB, version=${verMatch[1]})`);
