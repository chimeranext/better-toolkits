# Proposal

## Why

Jidoka (2026-12-15): local MCP servers kept dying at spawn in fresh
worktrees and nothing respawned them. `opencode reload` reloads
configuration but does not relaunch dead processes; dead servers only
lazy-reconnect on their next tool call, and only when the resolved
command works. While the repo-root override existed, every respawn
died identically on missing per-folder dependencies, so the failure
looked permanent. PR #223 removed that override. Two gaps remain:
local servers still spawn one process per directory (the default),
and nothing detects a dead server until a human notices.

## What Changes

- Canonical local MCP registrations gain `pool: true`: one shared
  process per server for the whole machine instead of one per
  directory. Applies to the bootstrap canonical servers and the
  OpenCode installer registrations. Cursor installers are unchanged
  (their schema has no pool field).
- Add `shared/scripts/check-mcp-status.sh`: runs `opencode mcp list`,
  prints it, and exits 1 when any server reports `Error`.
  `needs authentication` is a warning, not a failure. Missing
  `opencode` binary skips cleanly with exit 0.
- Wire the check as a local commit + pre-push hook
  (`mcp-status-check`) in `.pre-commit-config.yaml`.
- Document the dead-server rule in the credential SSOT
  (`shared/bootstrap/agents/better.md`) and the `AGENTS.md` hooks
  table.

## Capabilities

### New Capabilities
- `mcp-pool-healthcheck`: shared-process pooling for canonical local
  MCP servers plus a local status gate that fails on dead servers.

### Modified Capabilities
- None. Registration names and commands are unchanged; `pool` is
  additive.

## Impact

- Code: `shared/bootstrap/cli/lib/mcp.js`,
  `apps/web/public/install-opencode.sh`, new
  `shared/scripts/check-mcp-status.sh`, `.pre-commit-config.yaml`,
  SSOT docs.
- Runtime: existing global configs gain `pool: true` on next
  bootstrap setup run. Until then, hand-applied locally for dogfood.
- Stacked on PR #226 (`feat/ads-credentials`) because the SSOT docs
  layer on its credential table. Retarget in stack order.
