# Proposal

## Why

The repo-root `opencode.json` contains only `mcp.servers` with
clone-relative commands (`shared/mcp/<folder>/server.js`). Inside the
repo that file shadows the canonical global registration, which
points at installed copies under `~/.local/share/better-toolkits/mcp`.
Every fresh worktree then fails all local MCP servers with
`ERR_MODULE_NOT_FOUND` until someone installs or symlinks
`node_modules` per folder. Consumers never needed the clone — the
bootstrap canonical registration already solved distribution — so the
repo override is a second, worse registration of the same servers.

## What Changes

- Delete the repo-root `opencode.json`. OpenCode sessions inside the
  repo resolve MCP servers from the global canonical registration
  (installed copies), with no per-worktree dependency state.
- No other harness override exists to remove: there is no
  `.cursor/mcp.json` or `.vscode/mcp.json` at the root, and the one
  toolkit `.mcp.json` is empty.

## Capabilities

### New Capabilities
- None.

### Modified Capabilities
- `toolkits-initial-setup`: the canonical MCP registration is the
  only registration. The repo root carries no MCP override.

## Impact

- Code: delete `opencode.json` at the repo root (7 server entries,
  all local paths).
- Runtime: contributors test MCP changes by syncing the changed
  folder into the installed destination (`cp` + `npm ci`), the same
  flow already used for dogfood. Fresh machines run the normal
  bootstrap setup once, as before.
- Stacking: none. Independent of PRs #220 and #222.
