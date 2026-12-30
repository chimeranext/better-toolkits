# Design

## Context

Current state (`shared/mcp/notion-multi-workspace/server.js`):

- `VERSION = "2022-06-28"` is sent as the `Notion-Version` header on
  every call (`api()`).
- `queryDb(dbId, fetchFn, throttleMs, workspace)` posts directly to
  the legacy `POST /v1/databases/{dbId}/query` through `paged()`
  (`page_size: 100`, `start_cursor` continuation).
- `query_database` calls `queryDb` with the parsed database id.
- `fetch_tree` probes page then database (`kindOf`), and
  `fetchDatabase` retrieves the database for its title, then calls
  `queryDb` with the id (a second retrieval of the same object
  happens only if `queryDb` starts resolving internally).
- A 404 from `api()` appends `contentAccessHint(text)` (Wave 1);
  `kindOf` also appends the hint when both probes fail.

Target model (Notion API `2025-09-03`, upgrade guide and
working-with-databases guide):

- `GET /v1/databases/{database_id}` returns `data_sources: [{id,
  name}]` and no longer carries the row schema.
- `POST /v1/data_sources/{data_source_id}/query` returns the same
  page rows as the legacy database query, paginated with
  `start_cursor` / `next_cursor` / `has_more`.
- Permissions stay at database level: the connection must have the
  parent database shared, or the data source query returns 404.
- The other endpoints this server uses (`GET /v1/pages/{id}`,
  `GET /v1/blocks/{id}/children`, `GET /v1/databases/{id}`) keep
  their paths under `2025-09-03`; only the database query path
  moves. Page objects may carry a `data_source_id` parent, which
  this server does not read (it reads `properties`, `id`, `title`).

## Goals / Non-Goals

**Goals:**

- Migrate row queries to `POST /v1/data_sources/{id}/query` under
  `Notion-Version: 2025-09-03` with identical tool outputs.
- Fix the multi-source rule before coding: query `data_sources[0]`,
  the first entry in the order `GET /v1/databases/{id}` returns.
- Keep every pre-existing test passing; adapt mocks to the new
  endpoints instead of deleting tests.

**Non-Goals:**

- Selecting a data source by name or id (no new parameter).
- Merging rows from several data sources of one database.
- Live verification against a real workspace in this change
  (mocked fetch only; no writes anywhere).

## Decisions

### D1: Bump the global `VERSION` constant to `2025-09-03`

One header value serves all calls. The pages/blocks/databases-get
paths are unchanged in `2025-09-03`, and `GET /v1/databases/{id}`
must already use the new version to return `data_sources` (the
upgrade guide discovery step does exactly this). No per-endpoint
version split.

### D2: Resolve through three small helpers, keep `queryDb` as the entry point

- `firstDataSourceId(db)` (pure, exported): returns
  `db.data_sources[0].id`; accepts an entry object with `id` (the
  documented shape). Throws
  `database {db.id} has no data sources to query` when the array is
  missing, empty, or its first entry has no id. The error carries
  ids only, never tokens or response bodies.
- `resolveDataSourceId(dbId, fetchFn, throttleMs, workspace)`:
  sleeps `throttleMs` (same convention as every other call site),
  `GET /v1/databases/{dbId}`, returns `firstDataSourceId(db)`.
- `queryDataSource(dsId, fetchFn, throttleMs, workspace)`: reuses
  `paged()` against `/v1/data_sources/{dsId}/query` with
  `{page_size: 100}`.
- `queryDb(dbId, fetchFn, throttleMs, workspace, db?)` (exported
  for tests): uses the supplied `db` when present, otherwise
  resolves; then queries the data source. Existing call sites keep
  working unchanged except `fetchDatabase` (D3).

### D3: `fetch_tree` reuses the retrieved database object

`fetchDatabase` already retrieves the database for its title.
Pass that object to `queryDb`, so the database probe costs no
extra request and the row query still needs exactly one resolve
(the object in hand). `kindOf` keeps its page-then-database probe
order and its 404 hint behavior verbatim.

### D4: First-data-source rule, documented in the tool surface

Multi-source databases return rows from `data_sources[0]` only.
The `query_database` description states the rule, so callers do
not guess. No parameter is added: the contract forbids inventing
one outside the spec, and single-source databases (the overwhelming
case, and every pre-`2025-09-03` database) are unaffected.

### D5: Errors keep flowing through `api()`

A 404 on the resolve GET or on the data source query still gets
the content-access hint from `api()`, with the integration id from
the error payload when present. The empty-`data_sources` error is
local (the database was readable), so it names the database id
only. Pagination errors propagate as today.

### D6: Tests adapt to the new endpoint; none are deleted

New mocked-fetch cases prove: (1) resolve-then-query hits
`/v1/data_sources/{ds}/query` and never the legacy path, with
`Notion-Version: 2025-09-03` on both calls; (2) two data sources
means only the first is queried; (3) `has_more`/`next_cursor`
continues on the same data source; (4) empty `data_sources` throws
and issues no query; (5) a 404 on resolve keeps the content-access
hint; (6) `fetch_tree` on a database root lists rows fetched via
the data source. The `query_database` tool itself is not exercised
through the ViteMCP harness (same limitation as before); its logic
is `queryDb`, which the new tests call directly.

## Risks

- Other `2025-09-03` shape changes (page parent, block objects)
  are not read by this server; if Notion renames a field this
  server does read, mocked tests cannot catch it. Live read-only
  verification is recorded as a follow-up uncertainty, not faked.
- Wiki databases may return data source objects among query
  results (current docs). The `2025-09-03` contract for regular
  databases returns pages only; filtering wiki results is out of
  scope and noted in the evidence uncertainties.
- The 10,000-row query cap documented for current versions is not
  surfaced by this server today and stays out of scope; cursor
  pagination behavior is unchanged.
