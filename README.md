# agy-db

> **🌐 [中文文档](./README.zh-CN.md)**

Multi-database viewer and MCP toolset plugin for Google Antigravity, built with **Richuff UI** (light-glass design) and mounted right under Antigravity's **Plugins** sidebar navigation (`a[href="/customizations"]`), following the `agy-ssh` sidecar + CDP injection architecture.

## Supported Databases

- **SQLite** (zero external native build; powered by Node 24 built-in `node:sqlite`)
- **MySQL / MariaDB** (`mysql2`)
- **PostgreSQL** (`pg`)
- **MongoDB** (`mongodb`)
- **Redis** (`ioredis`, non-blocking `SCAN` + typed value inspection)

## Features

- **Antigravity Sidebar Menu Mount**: Automatically attaches a **数据库查看** entry beneath `Plugins` in `[data-testid="sidebar-navigation-items"]`, surviving React re-renders via scoped `MutationObserver` and cooperating cleanly with sibling plugins (`agy-ssh`, `agy-context`).
- **Richuff UI Light-Glass Workspace**: Built directly from `richuff-ui` vanilla components (`createTable`, `createSelect`, `createTabs`, `createModal`, `createDrawer`, `createPopconfirm`, `createDescriptions`, `createBadge`, `createAlert`, `toast`, `initTooltip`).
- **Read-Only First & Controlled Queries**: Every connection defaults to Read-Only mode. Single-statement validation blocks multi-statement smuggling and dangerous operations (`DROP DATABASE`, `FLUSHALL`, `$where`, `INTO OUTFILE`, etc.), while controlled writes on explicitly writable connections require secondary modal confirmation.
- **MCP Integration (`db-viewer`)**: Shares saved encrypted connections (`~/.agy-db/connections.json`, AES-256-GCM) and query history with AI conversations via `db_list_connections`, `db_test_connection`, `db_list_databases`, `db_list_tables`, `db_describe_table`, `db_preview_data`, `db_query`, and `db_history`.

## Development & Build

```bash
npm install
npm run typecheck
npm run build
npm test
```
