# Proposal

Change ID: `notion-datasource-api-migration`

Spec domain: `area:meta` (shared MCP servers under `shared/mcp/`)

## Why

The custom Notion MCP server (`shared/mcp/notion-multi-workspace/server.js`)
sends `Notion-Version: 2022-06-28` and queries rows through the legacy
`POST /v1/databases/{database_id}/query` endpoint. Notion API version
`2025-09-03` splits databases from data sources: a database is a
container, `GET /v1/databases/{database_id}` returns a `data_sources`
array, and rows are queried with `POST /v1/data_sources/{id}/query`.
The upgrade guide states that database read/query actions fail for
connections still on the previous version once a database gains a
second data source. The server must migrate before that failure mode
reaches existing databases.

## What Changes

- Send `Notion-Version: 2025-09-03` on every Notion API call.
- `query_database(database)`: resolve the data source through
  `GET /v1/databases/{database_id}`, then query
  `POST /v1/data_sources/{data_source_id}/query` with the existing
  `page_size: 100` and cursor pagination. When the database returns
  several data sources, query the first one in the order returned.
  No new tool parameter selects a data source.
- `fetch_tree` on a database root or child database: keep the
  page/database probe, and fetch rows through the same data source
  resolution, reusing the database object already retrieved for the
  title instead of retrieving it twice.
- Preserve the Wave 1 content-access hint: a 404 from any call still
  appends the owner-action hint with the exact connection URL.
- Bump the server version from `0.2.2` to `0.3.0` in `package.json`,
  the `package-lock.json` root entries, and the ViteMCP server name
  version in `server.js`.
- Adapt the mocked-fetch tests to the new endpoints. Existing tests
  stay; new tests cover resolution, the first-data-source rule,
  pagination, the empty-`data_sources` error, and the 404 hint on
  the new path.

## Capabilities

### New Capabilities

- `notion-datasource-api`: database row queries go through the
  `2025-09-03` data source model (retrieve database, take the first
  data source, query it) for both `query_database` and `fetch_tree`.

### Modified Capabilities

- None. Tool names, parameters, outputs, credential resolution, and
  recursion semantics are unchanged.

## Non-Goals

- No live writes against any Notion database (read-only migration;
  mocked tests only in this change).
- No new `data_source` tool parameter and no querying of secondary
  data sources of a multi-source database.
- No changes to other MCP servers, to the root `marketplace.json`
  (controller-owned), or to credentials/TOML handling.
- No search API, page creation, or relation handling: this server
  uses none of them.

## Success Criteria

- `grep` shows no `/databases/{id}/query` call and no
  `2022-06-28` version string left in `server.js`.
- `node --test test/` passes with the adapted mocks, including the
  pre-existing 18 tests.
- A database mock with two data sources proves only the first data
  source receives the query, and a paginated mock proves cursor
  continuation on the data source endpoint.
- `openspec validate notion-datasource-api-migration` passes.

## Impact

- Code: `shared/mcp/notion-multi-workspace/server.js`, its tests, and
  the `0.3.0` version bump in `package.json` / `package-lock.json`.
- Runtime: one extra `GET /v1/databases/{id}` per `query_database`
  call (already paid by `fetch_tree` database pages, which reuse
  the retrieved object). Permissions are unchanged: content access
  is granted at database level, so the data source query inherits
  the same grant.
- Risk: multi-source databases silently return only the first data
  source rows. That rule is documented in the tool description and
  in the design; selecting a data source is out of scope here.
