# Design

## Context

Observed state (2026-12-15):

- Consumers never need the clone: `canonicalServers()` in
  `shared/bootstrap/cli/lib/mcp.js` registers every local MCP with a
  command under `~/.local/share/better-toolkits/mcp/<folder>/`
  (`mcpDest`), populated by the publish tarballs. The global OpenCode
  config on a set-up machine already carries these entries, and the
  servers start from any working directory.
- The repo-root `opencode.json` holds only `mcp.servers` (7 entries)
  with relative `shared/mcp/...` commands. Project config shadows
  global config, so sessions inside the repo use the clone copies.
- Every fresh worktree lacks `node_modules` in all seven MCP folders
  (gitignored, never copied by `git worktree add`). Reproduced:
  all seven fail at spawn with `ERR_MODULE_NOT_FOUND` for
  `@vitemcp/server`. Manual symlinks per worktree fix it, but the
  state must be recreated for every new worktree forever.
- `shared/bootstrap/scripts/setup-worktree.sh` installs only the
  root lockfile; it ignores the MCP folders. No generator writes the
  repo-root file (checked bootstrap lib and scripts).

## Goals / Non-Goals

**Goals:**

- One registration SSOT: the canonical global config. Sessions inside
  or outside the repo resolve the same servers the same way.
- Zero per-worktree dependency state for MCP startup.

**Non-Goals:**

- Automating `node_modules` symlinks in `setup-worktree.sh`
  (kept as fallback if in-repo dogfood ever needs live edits).
- Publishing MCP packages to npm (`@chimeranext/*-mcp` names exist
  but return 404 today) or converting folders to a root workspace.
- Touching toolkit `.mcp.json` files (surveyed: the single one is
  empty) or other harnesses.

## Decisions

### D1: Delete the repo-root override file

The file contains nothing besides `mcp.servers`, so deletion is the
whole change. OpenCode then resolves the global config in every
directory. Contributors who edit MCP code in the repo sync the folder
to the installed destination to test, exactly as done for the Gmail
tools dogfood (`cp` + `npm ci`, then restart the session).

### D2: Rejected — automate symlinks in setup-worktree

Extending `setup-worktree.sh` to symlink every MCP folder's
`node_modules` from a cache would also work, but it perpetuates two
registrations and a cache-matching problem (lockfiles differ per
folder and per branch). Deleting the shadow registration removes the
class of failure instead of automating its workaround.

### D3: Rejected — npm-published packages

Pointing canonical commands at `npx -y @chimeranext/<pkg>` would be
the cleanest consumer story long-term, but it needs a publishing
pipeline, registry auth, and version policy. Out of scope here; the
tarball-to-`mcpDest` flow already works for consumers.

## Risks

- A contributor who clones the repo and opens OpenCode before running
  bootstrap setup gets no local MCP servers (only remote ones). This
  matches consumer behavior and setup is the documented prerequisite;
  the old override only "worked" after a manual per-folder install.
- In-repo MCP edits stop being live until synced to the installed
  destination. The sync step is two commands and already documented
  by practice in the Gmail tools change.
