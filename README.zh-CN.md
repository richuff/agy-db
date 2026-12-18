# agy-db

> **🌐 [English Documentation](./README.md)**

面向 Google Antigravity 的多数据库查看器插件，基于 **Richuff UI** 浅色玻璃态（Light-Glass）组件库构建，并参考 `agy-ssh` 的 Sidecar + CDP 注入方式，将 **DataBase** 入口直接挂载在 Antigravity 左侧栏 `Plugins`（`/customizations`）菜单下方。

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
2. **Richuff UI 轻玻璃工作区与数据表格增强**：
   - 支持分页、模糊检索、点击列头自动填入 `WHERE`、服务端排序、列显示/隐藏勾选、固定首列、拖拽列宽并持久化、当前页与全表（最高 5 万行）CSV/JSON 导出。
   - 解除只读后支持可视化行级增删改（`+ 新增行`、双击单元格行内编辑、行详情抽屉编辑、复选框批量删除），以及 Redis 细粒度编辑（新增 Key、String/Hash/List/Set/ZSet 增改删项、可视化 TTL 设置）。
3. **查询控制台与库结构工具**：
   - 支持多查询标签页、表名/列名自动补全、一键 SQL/JSON 格式化、一键 `EXPLAIN` 执行计划分析与全表扫描（`ALL` / `Seq Scan` / `SCAN` / `COLLSCAN`）告警。
   - 支持整库 DDL 一键导出（`.sql`）与跨库/跨环境 **Schema Diff** 表/列/索引差异对比。
4. **安全脱敏、SSH 隧道与凭据加密**：
   - 默认只读保护 + 默认敏感列自动脱敏（`password`/`secret`/`token`/`phone`/`id_card` 等，UI 可一键切回原文，MCP 默认开启防敏感信息泄漏）。
   - 支持基于 `ssh2` 的 SSH 隧道端口转发，可直接复用 `~/.agy-ssh` 已配置服务器与加密凭据，或自定义跳板机。
5. **省 Token 的 MCP 工具集（`db-viewer`，共 14 个工具）**：
   - 提供 `db_schema_overview`、`db_quick_stats`、`db_batch_query`、`db_explain`、`db_dump_ddl`、`db_schema_diff` 等聚合与紧凑列式输出工具，与侧边栏 UI 共享连接配置与查询历史。

## 开发与测试

```bash
npm install
npm run typecheck
npm run build
npm test
```
