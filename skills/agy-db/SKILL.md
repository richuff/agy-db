---
name: agy-db
description: Browse and query SQLite, MySQL, PostgreSQL, MongoDB, and Redis databases via MCP tools and the Antigravity sidebar Database Viewer panel.
---

# Database Viewer (agy-db)

Provides a Richuff UI database viewer mounted under Antigravity's Plugins sidebar entry and the `db-viewer` MCP server sharing saved connections and query audit history.

## Usage Guidelines

1. **Discover before querying**: Call `db_list_connections` first, then `db_list_tables` and `db_describe_table` to inspect exact column/field names before writing queries.
2. **Prefer `db_preview_data` for browsing**: It handles safe pagination, search, sorting, and Redis key type formatting (`string`/`hash`/`list`/`set`/`zset`/`stream`) automatically.
3. **Read-only by default**: `db_query` enforces single-statement read-only queries (`SELECT`, `SHOW`, `DESCRIBE`, `EXPLAIN`, safe `PRAGMA`, MongoDB `find`/`aggregate`/`count`/`distinct`, Redis read commands). Never attempt destructive writes unless the user explicitly configured the connection as writable and asked for the change (`allowWrite: true`).
4. **Compact MCP signatures**:
   - `db_list_connections`: `{}`
   - `db_test_connection`: `{ connection }`
   - `db_list_databases`: `{ connection }`
   - `db_list_tables`: `{ connection, database?, search? }`
   - `db_describe_table`: `{ connection, table, database? }`
   - `db_preview_data`: `{ connection, table, database?, page?, pageSize?, search?, where?, sortBy?, sortDir? }`
   - `db_query`: `{ connection, query, database?, limit?, allowWrite?, maxOutputChars? }`
   - `db_history`: `{ limit?, connection? }`
