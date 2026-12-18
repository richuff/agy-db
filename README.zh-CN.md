# agy-db

> **🌐 [English Documentation](./README.md)**

面向 Google Antigravity 的多数据库查看器插件，基于 **Richuff UI** 浅色玻璃态（Light-Glass）组件库构建，并参考 `agy-ssh` 的 Sidecar + CDP 注入方式，将 **数据库查看** 入口直接挂载在 Antigravity 左侧栏 `Plugins`（`/customizations`）菜单下方。

## 支持数据库

- **SQLite**：基于 Node 24 内置 `node:sqlite`（零原生编译依赖，支持扫描本地 `.db`/`.sqlite` 文件）
- **MySQL / MariaDB**：基于 `mysql2`
- **PostgreSQL**：基于 `pg`（支持多 Schema）
- **MongoDB**：基于 `mongodb`（集合浏览、采样结构推导、索引查看、JSON 过滤与聚合）
- **Redis**：基于 `ioredis`（DB 索引切换、非阻塞 `SCAN`、支持 String / Hash / List / Set / ZSet / Stream 预览）

## 核心特性

1. **参考 `agy-ssh` 的插件菜单挂载机制**：
   - `sidecar.json` + `bootstrap.mjs` 守护进程同时拉起本地 API 服务（`server.mjs`）与 CDP 注入器（`main.mjs`）。
   - 自动在 `[data-testid="sidebar-navigation-items"]` 的 `a[href="/customizations"]` 下方挂载 `#__agy_db_item__`（与 `agy-ssh` / `agy-context` 和平共存不抢槽位），支持重载保活与轻量版本探针。
2. **Richuff UI 轻玻璃工作区**：
   - 使用 `richuff-ui` 原生组件体系与 Lucide 图标（`createTable`、`createSelect`、`createTabs`、`createModal`、`createDrawer`、`createPopconfirm`、`createDescriptions`、`toast`、`initTooltip`）。
   - 数据浏览支持分页、关键字检索、安全 `WHERE` / JSON 过滤、服务端排序、CSV/JSON 导出，以及点击行弹出右侧抽屉查看完整字段与 JSON。
3. **默认只读保护 + 受控查询 + 凭据加密**：
   - 本地连接配置保存在 `~/.agy-db/connections.json`，密码与连接 URI 使用 AES-256-GCM 加密存储，接口与 MCP 绝不回传明文凭据。
   - 查询台默认只读，拦截多语句、危险写命令与服务端 JS 操作符；显式关闭「只读保护」后执行写操作仍需二次弹窗确认并写入 `~/.agy-db/audit.log`。
4. **MCP 工具联动（`db-viewer`）**：
   - 提供 `db_list_connections`、`db_test_connection`、`db_list_databases`、`db_list_tables`、`db_describe_table`、`db_preview_data`、`db_query`、`db_history`，与侧边栏 UI 共享配置与查询历史。

## 开发与测试

```bash
npm install
npm run typecheck
npm run build
npm test
```
