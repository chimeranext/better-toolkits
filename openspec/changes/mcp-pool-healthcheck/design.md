# Design

## Context

Observed OpenCode behavior (2026-12-15, this machine):

- Local servers spawn once per session directory by default
  (`pool` defaults to `false` in the official MCP config docs).
  The same server in five worktrees is five independent processes,
  each resolved through that directory's config chain.
- A server that dies at spawn stays `Error` in `/mcps` and
  `opencode mcp list`. `opencode reload` reloads configuration
  files but does not relaunch dead processes; reconnect happens
  lazily on the next tool call (`It reconnects on the next call`
  in the client error), and only succeeds when the resolved
  command works. There is no supervisor, restart policy, or CLI
  `mcp restart` subcommand (only `list`, `add`, `auth`, `logout`).
- With PR #223 merged, project config no longer shadows the global
  canonical registration, so commands resolve to absolute installed
  paths identical from every directory — the precondition the
  official docs require for sharing (`pool: true` needs identical
  command, cwd behavior, and environment across directories).

## Goals / Non-Goals

**Goals:**

- One shared process per local MCP server per machine: a death is
  respawned once, on next use, instead of per-directory zombies.
- A local gate that makes dead servers visible at push time, not
  whenever a human opens `/mcps`.
- Graceful degradation: machines without OpenCode, or with only
  auth-pending servers, never turn the gate red for unrelated work.

**Non-Goals:**

- Patching OpenCode itself (respawn-on-reload belongs upstream;
  this change works within documented config fields).
- Pooling remote servers (already pooled by default) or Cursor
  registrations (their schema has no pool field).
- Auto-restarting anything from CI: the hook is local pre-push only.

## Decisions

### D1: `pool: true` on every canonical local registration

In `canonicalServers()` (bootstrap cli) every `type: "local"` entry
gains `pool: true`. The OpenCode installer script
(`install-opencode.sh`) gains the same field on its seven local
entries. Commands are absolute (`mcpDest`, home binaries) or the
same `npx` string everywhere, so the sharing preconditions in the
docs hold. Remote entries already default to pooled and stay
untouched; Cursor installers stay untouched.

### D2: Status check is a small shell gate, local-only

`shared/scripts/check-mcp-status.sh` captures `opencode mcp list`,
echoes it (stderr stays attached to the terminal, nothing is
discarded), and fails only on lines reporting `Error`.
`needs authentication` prints a warning and passes. No `opencode`
binary, or an empty list output, skips with exit 0 so machines
without the stack never block. Wired as `mcp-status-check-push`
with `stages: [pre-push]`, mirroring the marketplace check entry.

### D3: The rule lives in the SSOT, not just the script

`better.md` gains the dead-server paragraph next to the credential
map (spawn-per-directory, lazy reconnect semantics, run the check
after MCP/config changes, `Error` = Jidoka stop at the resolution
source). `AGENTS.md` gets one hooks-table row. The cascade sync
propagates both to every harness copy.

## Risks

- Pooled local servers share one process across sessions and
  directories: a wedged process now affects every session at once,
  but also has exactly one respawn path (next tool call), instead
  of N independent corpses. Documented trade-off, matches the
  remote-server default.
- The pre-push gate runs `opencode mcp list`, which talks to the
  background service. On a machine where the service is down the
  list can be slow; the script bounds it with `timeout 90` and
  treats timeout/empty output as skip-with-warning, never a block.
