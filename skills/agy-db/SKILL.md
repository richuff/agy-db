---
name: agy-db
description: Browse and query SQLite, MySQL, PostgreSQL, MongoDB, and Redis databases via token-efficient MCP tools and the Antigravity sidebar DataBase panel.
---

# Database Viewer (agy-db)

Provides a Richuff UI database viewer mounted under Antigravity's Plugins sidebar entry (`DataBase`) and the `db-viewer` MCP server sharing saved connections and query audit history.

## Token-Saving Rules (Always Follow)

1. **One-shot schema discovery (`db_schema_overview`)**: Do NOT call `db_list_tables` followed by N separate `db_describe_table` calls. Call `db_schema_overview` once (`limit: 30`, `includeCounts: false`) to get `"col(type PK)"` maps for all matching tables in a single turn. Use `db_list_tables({ namesOnly: true })` when you only need object names.
2. **Profile without pulling rows (`db_quick_stats`)**: When asked for row counts, null rates, distinct counts, or min/max ranges, call `db_quick_stats({ connection, table, columns })` instead of fetching rows.
3. **Batch related queries (`db_batch_query`)**: Combine up to 10 independent read-only SQL/MongoDB/Redis queries into a single `db_batch_query` call instead of making sequential `db_query` round-trips.
4. **Keep compact mode on & select only needed columns**:
   - `db_preview_data`, `db_query`, `db_batch_query`, and `db_describe_table` default to `compact: true` (columnar `columns + rows[][]` without repeated keys, cells truncated at `maxCellChars: 200`). Never disable `compact` unless you explicitly need full DDL or untruncated raw JSON blobs.
   - In `db_query` / `db_batch_query`, explicitly project needed columns (`SELECT id, status FROM ... LIMIT 20`) instead of `SELECT *` without a `LIMIT`.
5. **Sensitive column masking & read-only by default**: `db_preview_data`, `db_query`, and `db_batch_query` automatically mask sensitive fields (`password`, `secret`, `token`, `api_key`, `phone`, `id_card`, etc.) by default (`maskSensitive: true`); only pass `maskSensitive: false` if explicitly required by the user. `db_query` / `db_batch_query` enforce single-statement read-only queries unless the connection is writable and `allowWrite: true` is passed.
6. **Plan & schema analysis in one shot**: Use `db_explain` to diagnose slow queries / full-table scans (`ALL`, `Seq Scan`, `COLLSCAN`, `SCAN`), `db_dump_ddl` to export complete DDL, and `db_schema_diff` to compare two environments/databases in a single call.

## Compact MCP Signatures

- `db_list_connections`: `{}`
- `db_test_connection`: `{ connection }`
- `db_list_databases`: `{ connection }`
- `db_list_tables`: `{ connection, database?, search?, namesOnly?, limit? }`
- `db_schema_overview`: `{ connection, database?, search?, limit?, includeCounts? }`
- `db_describe_table`: `{ connection, table, database?, compact? }`
- `db_quick_stats`: `{ connection, table, database?, columns? }`
- `db_preview_data`: `{ connection, table, database?, page?, pageSize?, search?, where?, sortBy?, sortDir?, compact?, maxCellChars?, maskSensitive? }`
- `db_query`: `{ connection, query, database?, limit?, allowWrite?, compact?, maxCellChars?, maskSensitive?, maxOutputChars? }`
- `db_batch_query`: `{ connection, queries[], database?, limitPerQuery?, maxCellChars?, maskSensitive?, stopOnError?, maxOutputChars? }`
- `db_explain`: `{ connection, query, database?, maxOutputChars? }`
- `db_dump_ddl`: `{ connection, database?, search?, maxOutputChars? }`
- `db_schema_diff`: `{ sourceConnection, sourceDatabase?, targetConnection, targetDatabase?, maxOutputChars? }`
- `db_alter_table`: `{ connection, table, action: "add"|"modify"|"rename"|"drop", column?, newName?, type?, nullable?, defaultValue?, hasDefault?, comment?, database? }`
- `db_history`: `{ limit?, connection? }`
