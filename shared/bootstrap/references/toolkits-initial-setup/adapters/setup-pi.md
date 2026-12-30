# setup-pi — Pi adapter for /toolkits-initial-setup

Pi adapter for the local bootstrap flow. This adapter covers `~/.pi/agent/settings.json`,
`~/.pi/agent/mcp.json`, shared skills, and read-only verification. Pi does not consume the
Claude Code `hooks/hooks.json` or a marketplace plugin index. Follow
[`protocol.md`](../protocol.md): audit first, show the proposed diff, wait for explicit
human OK, then write.

Sources verified on 2026-12-15 against the official Pi repository
(`earendil-works/pi`, `packages/coding-agent/docs/`):
`configuration.md`, `settings.md`, `mcp.md`, `skills.md`, `models.md`, `providers.md`,
`cli.md`, `slash-commands.md`, `sessions.md`, `environment-variables.md`, and
`https://pi.dev`. The `abhinand5/pi-setup` repository served only as a community layout
reference (`~/.pi/agent` live tree and runtime paths). It is not a command source.

## Preflight (read-only)

Fail closed when `pi` is absent. This adapter does not install Pi.

```bash
command -v pi
pi --version
```

Read these paths only when they exist. Never print `auth.json` or
`mcp-auth.json` content.

| Audit item | Path or command |
| --- | --- |
| Agent directory | `~/.pi/agent` (or `PI_CODING_AGENT_DIR` / `--agent-dir`) |
| User settings | `~/.pi/agent/settings.json` |
| User MCP servers | `~/.pi/agent/mcp.json` |
| Shared skills | `~/.agents/skills/` |
| Pi user skills | `~/.pi/agent/skills/` |
| Configured MCP status | `pi mcp list --json` (connects to enabled servers, read-only) |
| Configured packages | `pi list` |
| Non-secret provider map | `~/.agents/llm-providers.toml` (when it exists) |

Report a table with: Pi version, agent directory, settings and MCP file presence, MCP
server count, shared skill folders present, and missing prerequisites. Do not write during
preflight.

## Configuration destinations

| File | Purpose |
| --- | --- |
| `~/.pi/agent/settings.json` | User settings, defaults, and resource paths. Optional schema key: `https://pi.dev/schemas/settings.schema.json` |
| `~/.pi/agent/mcp.json` | User-level MCP servers. Optional schema key: `https://pi.dev/schemas/mcp.schema.json` |
| `~/.pi/agent/auth.json` | Secret provider credentials. Written only by `setup-pi.sh`, mode `0600` |
| `~/.pi/agent/models.json` | Custom provider endpoints and model ids. Derived by `setup-pi.sh`, no secrets |
| `~/.pi/agent/skills/` | Pi user skills (same portable layout as Agent Skills) |
| `~/.config` equivalents | Not used by Pi for these files |

Merge approved changes into existing JSON objects. Keep unrelated keys and formatting.
Ask for HITL approval before each write outside the active workspace. Project `.pi/mcp.json`
and `.pi/settings.json` load only after project trust. Do not edit project files in this
adapter unless the user asks and approves the diff.

## MCP registration

The MCP server list SSOT is `shared/mcp/*` plus `canonicalServers()` in
`shared/bootstrap/cli/lib/mcp.js`, same as [`setup-opencode.md`](setup-opencode.md). Pi
reads the `mcpServers` object in `~/.pi/agent/mcp.json`:

```json
{
  "$schema": "https://pi.dev/schemas/mcp.schema.json",
  "mcpServers": {
    "context7": {
      "url": "https://mcp.context7.com/mcp"
    },
    "linear-multi-workspace": {
      "command": "node",
      "args": ["/abs/path/to/better-toolkits/shared/mcp/linear-multi-workspace/server.js"],
      "env": {
        "LINEAR_API_KEY": "${LINEAR_API_KEY}"
      }
    }
  }
}
```

Conversion rules from the OpenCode canonical shape (verified in `mcp.md`):

| OpenCode field | Pi field |
| --- | --- |
| `"type": "local"`, `command: [bin, ...args]` | `command: bin`, `args: [...args]` |
| `"type": "remote"`, `url` | `url` (streamable HTTP, `sse` is rejected) |
| `environment` | `env` |
| `{env:NAME}` | `${NAME}` |
| `command` array | `command` string plus `args` array |

Rules:

- Server names allow only letters, digits, `_`, and `-`. Keep the canonical names, including
  `devtools-e2e-browser`.
- Keep secrets as environment variable names only. Never write secret values to
  `mcp.json`, chat, or logs. Use the existing 0600 environment files.
- Keep the same `PATH` pin rule for `npx`-based servers as
  [`setup-opencode.md`](setup-opencode.md) (`env.PATH` with the full value).
- `pi mcp add` and `pi mcp remove` write `~/.pi/agent/mcp.json` by default. Use them or an
  approved idempotent JSON merge. Do not use `--local` unless the user approves project
  configuration.
- After a change, run `pi mcp list` to verify connections. Inside a session, `/mcp` shows
  state and `/reload` reloads changed servers.

## Shared skills

Pi discovers portable skills from `~/.agents/skills/` and `~/.pi/agent/skills/` (user
agent-directory skills). Project `.agents/skills/` and `.pi/skills/` also load when
present. Keep one shared install in `~/.agents/skills/`:

```bash
npx skills add chimeranext/better-toolkits --all -g
npx skills add chimeranext/better-toolkits --skill merge-advisor --agent '*' -g -y
```

Skill names live in each toolkit `package.json` `"skills"` field. Do not copy the same
skill into both `~/.agents/skills/` and `~/.pi/agent/skills/`. A name collision keeps the
first discovered skill and emits a warning. Optional explicit `skills` paths in
`~/.pi/agent/settings.json` resolve from the agent directory and need a HITL diff. After a
skill change, run `/reload` in an active session.

## Model and provider

Reference environment variable names only, never values. Examples from official
`providers.md`: `ANTHROPIC_API_KEY`, `OPENAI_API_KEY`, `DEEPSEEK_API_KEY`,
`NVIDIA_API_KEY`, `OPENROUTER_API_KEY`, `OPENCODE_API_KEY`, `GEMINI_API_KEY`.

Use `~/.agents/llm-providers.toml` as the non-secret SSOT for provider names, model IDs,
and `api_key_env` names. Use `~/.agents/secrets.env` (mode `0600`) as the secret-value SSOT.

Run the deterministic setup script (it never prints secret values):

```bash
# Dry-run: show the derived plan (provider/model/paths), write nothing
bash shared/bootstrap/scripts/setup-pi.sh --dry-run

# Apply: derive ~/.pi/agent/auth.json + ~/.pi/agent/settings.json from SSOT
bash shared/bootstrap/scripts/setup-pi.sh

# Check drift (exit 1 when derived config does not match)
bash shared/bootstrap/scripts/setup-pi.sh --check
```

Derivation contract (per official Pi docs: `providers.md`, `configuration.md`,
`settings.md`, `models.md`):

- `~/.agents/llm-providers.toml` maps to `~/.pi/agent/settings.json` (`defaultProvider`,
  `defaultModel`, selected from `models.ranking`).
- `~/.agents/secrets.env` maps to `~/.pi/agent/auth.json` with one API key entry per
  SSOT provider whose `api_key_env` resolves:
  `{"<provider>":{"type":"api_key","key":"<value>"}}`. File mode is `0600`.
- `~/.pi/agent/models.json` declares each custom provider that has a `base_url` and at
  least one `models.ranking` model: provider `baseUrl`, `api: "openai-completions"`, and
  the ranked model ids. Built-in providers and providers without a ranking model get no
  entry. No secret value is written to `models.json`.
- The script removes `enabledModels` from `settings.json`. Unset means all available
  models, so Ctrl+P cycling spans every authenticated provider, not only the default.
  Model identity has 3 values: inference provider, model creator or namespace, and
  model id (for example `(numes) deepseek/deepseek-v4.1-flash:free`).

Providers without a resolvable secret stay out of the cycle. Interactive OAuth login
remains available via `/login` when the user prefers browser or device auth. The script
covers the API-key path from the local secret store.

## Hooks

Pi has no Claude `hooks.json` shell matcher. Pi extensions can handle `tool_call` and
`tool_result` events, including permission gates, when a user installs them. This adapter
does not port Claude hooks and does not install stderr hooks or third-party extensions by
default. Do not write `~/.pi/agent/extensions/` or Pi package entries unless the user
explicitly selects that extension with HITL approval.

## Do not touch

Never print or commit `~/.pi/agent/auth.json`, `~/.pi/agent/mcp-auth.json`,
`~/.agents/secrets.env`, or MCP log files.

`~/.pi/agent/auth.json` is a secret credential file (official Pi docs: `providers.md`,
`configuration.md`). It MAY be written only by `shared/bootstrap/scripts/setup-pi.sh` as a
deterministic derivation from `~/.agents/secrets.env`. The script MUST set mode `0600`
and MUST NOT print secret values. Do not hand-edit `auth.json`.

Never edit, print, or commit `~/.pi/agent/sessions/`, `~/.pi/agent/npm/`,
`~/.pi/agent/git/`, or `~/.pi/agent/local-models.json`.

## Verify (read-only)

```bash
pi --version
pi --list-models
pi mcp list --json
pi list
ls ~/.agents/skills
ls ~/.pi/agent/skills
```

Expected results:

- `pi mcp list` exits 0 and shows the approved servers connected with tools. Exit 1 means an
  invalid entry or a disconnected enabled server.
- Shared skill folders exist under `~/.agents/skills/`.
- In an interactive session, the startup header lists loaded resources and skills.
  `/skill:<name>` forces a skill, and `/mcp` lists configured servers without writes.
- `pi list` shows configured Pi packages. No better-toolkits marketplace plugin exists for
  Pi in this adapter.

Do not run destructive commands. Do not call `login`, `logout`, `remove`, or `update`
commands during verification.

## Non-goals (v1)

- Installing Pi or changing the host Pi installation.
- Editing credentials, sessions, package caches, or local model state.
- Porting Claude Code hooks or installing stderr hooks in Pi.
- Pi package or marketplace distribution for better-toolkits plugins.
- Writing project `.pi/` configuration without explicit HITL approval.

## Related

- [`protocol.md`](../protocol.md) — bootstrap orchestration.
- [`docs/multi-harness-ssot.md`](../../../../../docs/multi-harness-ssot.md) — multi-harness SSOT.
- [Pi Skills](https://github.com/earendil-works/pi/blob/main/packages/coding-agent/docs/skills.md)
- [Pi MCP Servers](https://github.com/earendil-works/pi/blob/main/packages/coding-agent/docs/mcp.md)
- [Pi Configuration](https://github.com/earendil-works/pi/blob/main/packages/coding-agent/docs/configuration.md)
