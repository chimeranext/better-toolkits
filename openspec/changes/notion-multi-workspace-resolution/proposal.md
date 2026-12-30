# Proposal

## Why

The Notion MCP server reads a single `NOTION_API_KEY` from the
environment. Notion integrations are per-workspace: one token only
sees pages and databases in its own workspace, shared with that
integration. A second workspace (for example a company workspace)
returns `404 object_not_found` through the personal token, with no
way to select another credential. The Linear and Slack MCP servers
already solved this exact problem with a flat credentials TOML plus
an explicit `workspace` parameter. Notion is the only
multi-workspace server that never got the pattern.

## What Changes

- Add per-workspace credential resolution to
  `shared/mcp/notion-multi-workspace/server.js`, mirroring Linear:
  `~/.config/notion/credentials.toml` holds one `ntn_…` token per
  workspace alias plus a `default` name. Path override:
  `NOTION_CREDENTIALS_FILE`.
- Resolution order: explicit `workspace` tool parameter ->
  `NOTION_API_KEY` env (legacy single-workspace installs keep
  working unchanged) -> credentials.toml `default`.
- Both tools (`fetch_tree`, `query_database`) accept the optional
  `workspace` parameter and thread it through every API call.
- Unknown workspace errors list available alias names and never
  include token values.
- Tests mirror the Linear resolution suite (temp TOML, env control,
  no network, no real token).

## Capabilities

### New Capabilities
- `notion-multi-workspace`: per-workspace Notion credential
  resolution identical in shape to the Linear and Slack servers.

### Modified Capabilities
- None. The global registration and wrapper stay as they are; the
  env fallback keeps existing single-token setups working.

## Impact

- Code: `shared/mcp/notion-multi-workspace/server.js`, tests, README,
  package version bump to `0.2.0`.
- Runtime: users with several Notion workspaces create one
  integration per workspace, add each token to
  `~/.config/notion/credentials.toml` themselves, and pass
  `workspace` per call. No secret enters chat, logs, or repo files.
- Independence: no dependency on PRs #220, #221, #222, or #223.
