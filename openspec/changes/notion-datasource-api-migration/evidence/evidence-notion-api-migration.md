# Evidence — notion-datasource-api-migration

Change: `notion-datasource-api-migration` (Wave 3-N subordinate contract)
Worktree: `.agents/worktrees/notion-api-migration`
Branch: `feat/notion-datasource-api` (base `origin/dev` @ `39e7cbc8`)
Pushed: no (per contract; controller owns push/PR)

## Before / after endpoints

| Aspect | Before | After |
| --- | --- | --- |
| `Notion-Version` header | `2022-06-28` (`VERSION` const, `server.js:35`) | `2025-09-03` (`VERSION` const) |
| Row query path | `POST /v1/databases/{database_id}/query` (legacy) | `POST /v1/data_sources/{data_source_id}/query` |
| Database -> rows resolution | database id used directly in query path | `GET /v1/databases/{id}` -> `data_sources[0].id` -> query that data source |
| Multi-source rule | n/a (legacy endpoint fails per upgrade guide once a 2nd data source exists) | first data source in returned order only; documented in `query_database` description; no new parameter |
| `fetch_tree` database | probe page/database, `GET /v1/databases/{id}` for title, then legacy query | same probe; retrieved database object reused for resolution (no second GET); rows via data source |
| Pagination | `paged()` with `page_size: 100` + `start_cursor` | unchanged, now against the data source path |
| 404 content-access hint | appended by `api()` and by probe failure | unchanged; proven on both resolve GET and data source POST |
| Server version | `0.2.2` (package.json, lockfile root, ViteMCP) | `0.3.0` (same three places; lockfile changes limited to root name/version entries) |

Docs consulted (official Notion developer docs, fetched 2026-12-15):
upgrade guide `2025-09-03` (discovery step `GET /v1/databases/{id}`
returns `data_sources[]`; query path changes to
`/v1/data_sources/{data_source_id}/query`), `working-with-databases`
guide (database contains data sources; permissions remain at
database level; query returns pages for regular data sources), and
`query-a-data-source` reference (cursor pagination,
`POST /v1/data_sources/{data_source_id}/query`).

## Commands run and results

Setup (contract gate BGI): `node_modules` was absent in the
worktree, so it was symlinked from the main checkout
(`better-toolkits/shared/mcp/notion-multi-workspace/node_modules`).
The symlink is git-ignored and is not part of any commit.

| Command | Result |
| --- | --- |
| `npm --prefix shared/mcp/notion-multi-workspace test` (before changes, v0.2.2) | exit 0 — 18 pass, 0 fail |
| `openspec validate notion-datasource-api-migration` (design stage and final) | `Change 'notion-datasource-api-migration' is valid` |
| `node --check shared/mcp/notion-multi-workspace/server.js` | exit 0 |
| `npm --prefix shared/mcp/notion-multi-workspace test` (after changes, v0.3.0) | exit 0 — 26 pass, 0 fail (18 pre-existing + 8 new) |
| `timeout 5 node shared/mcp/notion-multi-workspace/server.js < /dev/null` | exit 0 — log: `[ViteMCP info] server is running on stdio` |
| `grep` for `2022-06-28`, legacy `/databases/{id}/query`, `0.2.2` in `server.js`/`package.json` | no matches in server code; remaining `0.2.2` in `package-lock.json` is the `@borewit/text-codec` dependency entry, untouched per claimed scope |

New tests (all mocked fetch, no network, no token):
resolve-then-query hits `/v1/data_sources/{id}/query` with
`Notion-Version: 2025-09-03` on both calls and never the legacy
path; first-of-two data sources only; cursor pagination continues
on the same data source; empty `data_sources` throws naming the
database and issues no query; 404 on resolve and on query both
keep the content-access hint with the exact connection URL;
`fetch_tree` database root lists data source rows.

## Uncertainties

- No live API call was made. Evidence is mocked-fetch only, per
  contract (read-only, no writes). A live read-only check with a
  real token under `2025-09-03` (page/block/database shapes) is a
  recommended post-merge verification for the controller; the
  upgrade guide states only database endpoints were restructured,
  and this server does not read page `parent` fields that changed
  shape.
- Multi-source databases return only `data_sources[0]` rows. Rows
  in later data sources stay invisible until a selection parameter
  is specified by a future change. This is the documented rule,
  not a silent default.
- Current docs note wiki databases may return data source objects
  among query results. The `2025-09-03` upgrade guide does not
  specify a `result_type` filter for this endpoint, so none was
  added and results are not filtered by `object` type. Wiki roots
  are a follow-up if they are ever fetched.
- Current docs describe a 10,000-row per-query cap with an
  `incomplete` request status. This server does not surface that
  status; cursor behavior is unchanged from the legacy query.
- The contract cites a macro-plan (section 5 phase 10 and section
  7.A) that was not found in this worktree by text search. The
  required behavior was taken from the contract text itself plus
  the official Notion docs above; no macro-plan statement was
  relied on beyond what the contract states.
