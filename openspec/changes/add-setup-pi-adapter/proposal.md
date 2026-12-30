# Proposal — add-setup-pi-adapter

Change ID: `add-setup-pi-adapter`

Domain: `area:meta`

## Why

The bootstrap protocol supports Claude Code, Cursor, and OpenCode adapters. Pi is a
minimal agent harness with its own configuration directory (`~/.pi/agent`), MCP server
file (`mcp.json`), and shared skill discovery (`~/.agents/skills`). A user who runs Pi
has no documented bootstrap adapter for local Pi configuration, MCP registration, and
shared skills. This change adds that adapter and a deterministic setup script that
derives Pi config from the local SSOT files without printing secrets.

## What Changes

- Add `shared/bootstrap/references/toolkits-initial-setup/adapters/setup-pi.md`.
  It covers preflight, configuration destinations, and MCP registration from
  the canonical server set. It also covers shared skills, model/provider environment
  variable names, hook limits, protected runtime paths, read-only verification, and
  non-goals.
- Add `shared/bootstrap/scripts/setup-pi.sh` (and PowerShell wrapper when applicable).
  The script reads `~/.agents/llm-providers.toml` (non-secret provider/model/env var
  names) and `~/.agents/secrets.env` (secret values, mode `0600`) and writes
  `~/.pi/agent/auth.json` + `~/.pi/agent/settings.json` + `~/.pi/agent/models.json`
  deterministically. It writes an `auth.json` entry for every provider whose key
  resolves, declares custom providers in `models.json`, and removes `enabledModels` so
  model cycling spans all providers. It never prints secret values.
- Add Pi to the adapter index table, harness detection table, harness argument list, and
  per-harness selector table in
  `shared/bootstrap/references/toolkits-initial-setup/protocol.md`.
- Update the protocol prose harness list and adapter count.
- Record the change in OpenSpec under `openspec/changes/add-setup-pi-adapter/`.

## Capabilities

### New Capabilities

- `toolkits-initial-setup`: Pi adapter behavior for bootstrap configuration destinations,
  shared skills, MCP registration, protected runtime paths, and read-only verification.

### Modified Capabilities

- None. The existing Claude, Cursor, and OpenCode adapters do not change.

## Impact

- Docs: `shared/bootstrap/references/toolkits-initial-setup/adapters/setup-pi.md` and
  `shared/bootstrap/references/toolkits-initial-setup/protocol.md` (adapter tables and
  count).
- Scripts: `shared/bootstrap/scripts/setup-pi.sh` (and PowerShell wrapper when
  applicable) writes `~/.pi/agent/auth.json`, `~/.pi/agent/settings.json`, and
  `~/.pi/agent/models.json` from local SSOT inputs. It does not install Pi.
- Runtime: Pi CLI must be installed by the user. The script writes only the declared Pi
  config files and never prints secrets.
- Multi-harness: adds a fourth adapter. Existing adapters remain unchanged.

## Non-goals

- Installing Pi.
- Cloning or vendoring `abhinand5/pi-setup`.
- Editing `opencode.json`, unrelated adapters, or the root marketplace manifest.
- Porting Claude Code hooks or installing stderr hooks in Pi.
- Claiming a better-toolkits marketplace plugin for Pi.
- Printing or committing `~/.pi/agent/auth.json` or `~/.agents/secrets.env` values.

## Success criteria

- `openspec validate add-setup-pi-adapter` exits 0.
- `setup-pi.sh` derives `~/.pi/agent/auth.json` from `~/.agents/secrets.env`,
  `~/.pi/agent/settings.json` and `~/.pi/agent/models.json` from
  `~/.agents/llm-providers.toml`, and removes `enabledModels` so cycling spans all
  providers, without printing secret values.
- `setup-pi.md` documents the script, `~/.pi/agent/settings.json`,
  `~/.pi/agent/auth.json`, `~/.pi/agent/models.json`, `~/.pi/agent/mcp.json`,
  `~/.agents/skills`,
  `~/.pi/agent/skills`, `~/.agents/llm-providers.toml`, protected runtime paths, and
  read-only verification.
- `protocol.md` lists four adapters, including Pi, in the adapter index table and related
  harness tables.
- `python3 shared/references/asd-ste100/scripts/prose_gate.py markdown <new .md files>`
  exits 0 for each new Markdown file.
- `python3 .github/scripts/check-sss-shims.py` exits 0.
