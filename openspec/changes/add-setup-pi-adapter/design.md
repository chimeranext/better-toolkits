# Design — add-setup-pi-adapter

## Context

Pi is a minimal agent harness from `earendil-works/pi` (MIT). Official documentation
verified on 2026-12-15 gives these facts:

- User configuration lives in `~/.pi/agent`, overridden by `PI_CODING_AGENT_DIR` or
  `--agent-dir` (`configuration.md`).
- `~/.pi/agent/settings.json` holds user settings, defaults, and resource paths
  (`settings.md`, `configuration.md`).
- `~/.pi/agent/mcp.json` holds user MCP servers in an `mcpServers` object
  (`mcp.md`).
- Pi discovers skills from `~/.agents/skills/` and `<agent-dir>/skills/`
  (`skills.md`, `configuration.md`).
- `pi mcp list [--json]` connects to enabled servers and prints state, tools, and errors.
  Exit 1 means an invalid entry or a disconnected server (`cli.md`, `mcp.md`).
- `pi --version`, `pi list`, and `pi mcp list` are shell commands (`cli.md`).
- Provider credentials use provider environment variables or `/login` (`providers.md`).
- Pi has no Claude Code `hooks.json`. Extensions can handle `tool_call` and `tool_result`
  events (`mcp.md` permissions section, `extensions.md` references).
- `pi install` supports npm, git, and local Pi packages (`packages.md`).

`abhinand5/pi-setup` is a community backup/restore setup for the live `~/.pi/agent` tree.
Its README names runtime state that must not be committed: `auth.json`, `sessions/`,
`npm/`, `git/`, and `local-models.json`. This change uses that repository only for layout
reference and copies no code or scripts.

## Goals / Non-goals

**Goals:**

- Add a Pi adapter that follows the existing adapter style: preflight, configuration,
  MCP registration, skills, hooks, verification.
- Keep every host write behind HITL approval and keep verification read-only.
- Use the canonical MCP server set as SSOT instead of a separate list.
- Reference environment variable names only and use `~/.agents/llm-providers.toml` as a
  non-secret provider map when it exists.

**Non-goals:**

- Installing Pi, editing host files, or cloning `pi-setup`.
- Porting Claude hooks to Pi extensions.
- Publishing better-toolkits as a Pi package or marketplace.
- Changing existing adapters or shared runtime scripts.

## Decisions

### D1: Adapter location and protocol index

Add `adapters/setup-pi.md` beside the three existing adapters. Add an adapter index table
at the start of Part L in `protocol.md` with four rows and a prose count. Then add Pi to
the harness detection table, harness argument list, per-harness selector table, and
profile-sync prose list. Other protocol phases stay unchanged for Pi v1. The adapter
states the Pi-specific steps.

### D2: MCP shape conversion

Pi reads `mcp.json` with `mcpServers`, `command`, `args`, `env`, `url`, and `headers`.
The canonical OpenCode shape uses `type: local`, a `command` array, `environment`, and
`{env:NAME}`. The adapter defines an explicit conversion table:

- `type: local` plus `command` array becomes `command` plus `args`.
- `environment` becomes `env`.
- `{env:NAME}` becomes `${NAME}`.
- `type: remote` plus `url` becomes `url`.
- Project `.pi/mcp.json` stays out of scope unless the user approves it.

### D3: Shared skills location

Pi already supports the Agent Skills location `~/.agents/skills/`. The bootstrap skills
CLI writes that directory. Pi user skills live in `~/.pi/agent/skills/`. The adapter uses the
shared location. It warns against duplicate copies in both locations because Pi keeps the
first discovered skill and emits a collision warning.

### D4: Hooks boundary

Pi has no shell hook file. The adapter documents that extensions can handle tool events,
but v1 does not install extensions or port Claude hooks. This prevents hidden writes to
`~/.pi/agent/extensions/` and third-party package installs outside the workspace.

### D5: Protected runtime paths

The adapter lists `auth.json`, `mcp-auth.json`, `sessions/`, `npm/`, `git/`,
`local-models.json`, and MCP log files as paths that must not be edited, printed, or
committed. Verification uses `pi --version`, `pi mcp list --json`, `pi list`, directory
listings, and in-session read-only commands (`/mcp`, `/skill:<name>`).

## Files touched

- `shared/bootstrap/references/toolkits-initial-setup/adapters/setup-pi.md` (new)
- `shared/bootstrap/references/toolkits-initial-setup/protocol.md` (adapter index table,
  harness tables, prose count)
- `openspec/changes/add-setup-pi-adapter/**` (proposal, design, tasks, spec delta,
  evidence)

No shared hooks are touched.

## Multi-harness adapter impacts

| Harness | Impact |
| --- | --- |
| Claude Code | None. `setup-claude.md` and `setup-opencode.md` stay unchanged. |
| Cursor | None. `setup-cursor.md` stays unchanged. |
| OpenCode | None. `setup-opencode.md` stays unchanged. |
| Pi | New adapter documents Pi configuration, MCP, shared skills, protected paths, and read-only verification. |

## Risks

- Pi documentation can change flags or paths. The adapter points to official docs and
  uses only verified commands. Verify against `pi --help` before a live mutation on a
  machine with Pi installed.
- `pi mcp list` starts enabled MCP servers to verify connections. It performs no config
  writes. The adapter labels that behavior honestly and keeps verification read-only.
