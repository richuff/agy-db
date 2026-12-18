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

- **Antigravity Sidebar Menu Mount**: Automatically attaches a **DataBase** entry beneath `Plugins` in `[data-testid="sidebar-navigation-items"]`, surviving React re-renders via scoped `MutationObserver` and cooperating cleanly with sibling plugins (`agy-ssh`, `agy-context`).
- **Richuff UI Light-Glass Workspace**: Full visual data grid with pagination, column visibility picker, sticky first column, drag-to-resize column widths, click-column-to-WHERE, visual row CRUD (inline double-click edit, drawer edit, `+ Add Row`, checkbox bulk delete), full-table CSV/JSON export (up to 50,000 rows), and Redis fine-grained Key/TTL/item editing.
- **Query Console & Diagnostics**: Multi-query tabs, table/column autocomplete, one-click SQL/JSON formatter, and one-click `EXPLAIN` execution plan analyzer with full-table-scan (`ALL` / `Seq Scan` / `SCAN` / `COLLSCAN`) warnings.
- **Security, SSH Tunnel & Schema Tools**: Default Read-Only protection, automatic sensitive-column masking (`password`/`secret`/`token`/`phone`/`id_card`) in both UI and MCP, AES-256-GCM credential storage, SSH Tunnel forwarding (reusing `~/.agy-ssh` servers or custom jump host via `ssh2`), full-database DDL export (`.sql`), and cross-database Schema Diff.
- **Token-Efficient MCP Server (`db-viewer`)**: 14 tools including `db_schema_overview`, `db_quick_stats`, `db_batch_query`, `db_explain`, `db_dump_ddl`, and `db_schema_diff`, with compact columnar output and default sensitive-column masking.

## Development & Build

```bash
npm install
npm run typecheck
npm run build
npm test
```
