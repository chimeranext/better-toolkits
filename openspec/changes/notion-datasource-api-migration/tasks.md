# Tasks

## 1. OpenSpec change (design before code)

- [x] 1.1 Write proposal, design, delta spec, and tasks under `openspec/changes/notion-datasource-api-migration/`
- [x] 1.2 Fix behavior in design: `VERSION` bump, resolve via retrieve database, first-data-source rule, 404 hint preserved, pagination reused

## 2. Server migration (`shared/mcp/notion-multi-workspace/server.js`)

- [x] 2.1 Set `VERSION` to `2025-09-03`
- [x] 2.2 Add `firstDataSourceId(db)`, `resolveDataSourceId(...)`, and `queryDataSource(...)`; rework `queryDb` to resolve then query (exported for tests)
- [x] 2.3 Pass the retrieved database from `fetchDatabase` into `queryDb`; keep `kindOf` probe unchanged
- [x] 2.4 Document the first-data-source rule in the `query_database` tool description; bump ViteMCP server version to `0.3.0`

## 3. Tests and version bump

- [x] 3.1 Add data source tests: resolve-then-query with version header, legacy path never called, first-of-two rule, cursor pagination, empty `data_sources` error, 404 hint, `fetch_tree` database root
- [x] 3.2 Bump `package.json` and `package-lock.json` root version entries `0.2.2` -> `0.3.0`
- [x] 3.3 Run `node --test test/` from the package folder; all pre-existing tests pass

## 4. Evidence and commits

- [x] 4.1 Write `evidence/evidence-notion-api-migration.md` (before/after endpoints, test commands and results, uncertainties)
- [x] 4.2 Validate OpenSpec change and commit messages (`prose_gate.py commit-msg`); commit in logical groups staging only claimed paths; do not push
