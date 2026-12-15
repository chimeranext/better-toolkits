# Tasks

## 1. MCP creation docs

- [x] 1.1 README: auth method + expiration subsection in the token requirement area (developer portal URL with `spaceId`, Token de API vs OAuth, sin vencimiento o ventana de un año guidance, share-with-DB step)
- [x] 1.2 README: source URL list (portal, MCP guide + SSE migration, SDK, Workers overview, databases guide, Postman collection, CLI overview + API requests)

## 2. SSOT and skill pointers

- [x] 2.1 better.md credential section: two-sentence creation rule (static token, no expiry or one-year window for private automation; OAuth reserved for official-MCP/Marketplace model)
- [x] 2.2 notion-content-ingestion protocol: Authentication section pointing at the MCP README decision and the verbatim-bookmark reason to not use the official MCP for ingestion
- [x] 2.3 Re-sync better profile cascade and verify `--check`

## 3. Verify and publish

- [x] 3.1 Confirm zero `mcp-secrets` mentions remain under `shared/mcp/notion-chimeranext/`; run folder tests and catalog check
- [ ] 3.2 Commit in logic groups (CvC, STE gate), push `docs/notion-auth-methods`, open draft PR to `dev`; HITL merge, then remove this worktree
