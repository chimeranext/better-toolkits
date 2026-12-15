# Proposal

## Why

Creating a Notion integration now happens in the developer portal
(`app.notion.com/developers?spaceId=<workspace-id>`), which asks two
creation-time questions the repo never documented: authentication
method (static API token vs OAuth) and token expiration. The wrong
combination by default breaks the custom server model: OAuth matches
the official hosted MCP (one user connection per workspace), while
this server consumes one static token per workspace from TOML. The
discovery cost was paid live (2026-12-15) when a company-workspace
database returned 404 through a personal-workspace integration.

## What Changes

- Document the auth-method and expiration decision in
  `shared/mcp/notion-chimeranext/README.md`: static API token for
  private automation (no expiry or one-year window, manual rotation), OAuth reserved
  for Marketplace-style user apps; portal URL with `spaceId`
  explained; per-workspace creation and DB sharing steps.
- Cite the source URLs used: developer portal, MCP get-started and
  SSE migration, official TypeScript SDK, Workers overview, data
  APIs database guide, Postman collection, and Notion CLI guides.
- Add the same decision in one paragraph to the credential SSOT
  (`shared/bootstrap/agents/better.md`) and a pointer section in the
  `notion-content-ingestion` skill protocol, the skill that invokes
  Notion ingestion.

## Capabilities

### New Capabilities
- None.

### Modified Capabilities
- `notion-multi-workspace`: creation-time auth decisions are
  documented where the server is created, summarized in the SSOT,
  and referenced from the ingestion skill protocol.

## Impact

- Docs only: MCP README, agent profile SSOT, one skill protocol.
  No server code, config, or behavior changes.
- Independent of PRs #220, #222, #224, #225, #226, #227. Base: `dev`.
