# toolkits-initial-setup Specification

## Purpose
Pi adapter support for the local bootstrap flow: read-only audit, HITL-gated writes to
Pi configuration destinations, shared skill discovery, canonical MCP registration, and
read-only verification.

## ADDED Requirements

### Requirement: Pi adapter document exists at the canonical path
The repository SHALL contain
`shared/bootstrap/references/toolkits-initial-setup/adapters/setup-pi.md` in the same
style as the Claude, Cursor, and OpenCode adapters.

#### Scenario: User selects the Pi harness
- **WHEN** a user invokes `/toolkits-initial-setup pi` or runs Pi in a detected Pi context
- **THEN** the setup flow loads `adapters/setup-pi.md`
- **AND** the flow runs audit, propose, ask, install, and verify steps for Pi

### Requirement: Configuration destinations are explicit
The Pi adapter SHALL name `~/.pi/agent/settings.json` and `~/.pi/agent/mcp.json` as user
configuration destinations. It SHALL also name `~/.pi/agent/auth.json` and
`~/.pi/agent/models.json` as destinations derived by the setup script from local SSOT.
It SHALL require explicit human approval before any write outside the active workspace.

#### Scenario: Settings file already exists
- **WHEN** `~/.pi/agent/settings.json` already contains unrelated keys
- **THEN** the adapter proposes an idempotent merge diff
- **AND** it waits for human OK before writing the file

### Requirement: Shared skills use Pi discovery paths
The Pi adapter SHALL document that Pi discovers shared skills from `~/.agents/skills/`
and user skills from `~/.pi/agent/skills/`. It SHALL direct shared skill installs to
`~/.agents/skills/` through the skills CLI.

#### Scenario: Skill installed for all agents
- **WHEN** the user installs a better-toolkits skill to `~/.agents/skills/`
- **THEN** Pi discovers the skill from that shared directory
- **AND** the adapter warns against duplicate copies in `~/.pi/agent/skills/`

### Requirement: MCP registration follows the canonical server set
The Pi adapter SHALL reference `shared/mcp/*` and `canonicalServers()` in
`shared/bootstrap/cli/lib/mcp.js` as the MCP server SSOT. It SHALL define the conversion
from the OpenCode shape to the Pi `mcpServers` shape and keep secrets as environment
variable references only.

#### Scenario: Convert an OpenCode MCP entry
- **WHEN** an OpenCode entry uses `"type": "local"`, a `command` array, `environment`,
  and `{env:NAME}`
- **THEN** the Pi entry uses `command`, `args`, `env`, and `${NAME}`
- **AND** no secret value appears in `~/.pi/agent/mcp.json`

#### Scenario: Invalid or disconnected server
- **WHEN** `pi mcp list` exits 1
- **THEN** the adapter reports the invalid entry or disconnected server
- **AND** it does not claim MCP verification passed

### Requirement: Model and provider references use names only
The Pi adapter SHALL reference environment variable names only in chat and diffs and SHALL
NOT print secret values. It SHALL point to `~/.agents/llm-providers.toml` as the
non-secret SSOT for provider names, model IDs, and API key environment variable names.

#### Scenario: Provider map exists
- **WHEN** `~/.agents/llm-providers.toml` exists
- **THEN** the adapter reads provider names, model IDs, and environment variable names
  from it
- **AND** it proposes `defaultProvider` and `defaultModel` in
  `~/.pi/agent/settings.json` with a HITL diff
- **AND** it removes any `enabledModels` restriction so model cycling spans every
  authenticated provider
- **AND** it does not print secret values

### Requirement: Setup script derives Pi config from SSOT
The adapter SHALL provide a deterministic setup script at
`shared/bootstrap/scripts/setup-pi.sh` (and a PowerShell wrapper when applicable). The
script SHALL read non-secret provider/model data from `~/.agents/llm-providers.toml` and
secret values from `~/.agents/secrets.env` (mode `0600`). It SHALL write
`~/.pi/agent/auth.json` with one API key credential per SSOT provider whose
`api_key_env` resolves to a secret value, so model cycling spans all providers. It SHALL
write or propose `~/.pi/agent/settings.json` with the selected `defaultProvider` and
`defaultModel`, and SHALL remove any `enabledModels` restriction. It SHALL write
`~/.pi/agent/models.json` declaring each custom provider that has a `base_url` and at
least one `models.ranking` model, with provider `baseUrl`, `api`, and ranked model ids.
Model identity has 3 values: inference provider, model creator or namespace, and model
id. The script SHALL create `~/.pi/agent/` when missing, set `auth.json` mode to `0600`,
never print secret values, and fail closed when required source files or keys are
missing.

#### Scenario: Derive auth, settings, and models from SSOT
- **WHEN** `~/.agents/llm-providers.toml` and `~/.agents/secrets.env` exist and contain
  a selected provider with `api_key_env`
- **THEN** the script writes `~/.pi/agent/auth.json` with
  `{"<provider>":{"type":"api_key","key":"<value>"}}` entries for every provider whose
  `api_key_env` resolves
- **AND** it writes `~/.pi/agent/settings.json` with the selected `defaultProvider` and
  `defaultModel` and without `enabledModels`
- **AND** it writes `~/.pi/agent/models.json` with custom provider `baseUrl` and ranked
  model ids and no secret values
- **AND** it does not print any key value

#### Scenario: Missing secret or source file
- **WHEN** `~/.agents/llm-providers.toml`, `~/.agents/secrets.env`, or the selected
  `api_key_env` value is missing
- **THEN** the script exits non-zero with a diagnostic that names the missing item
- **AND** it does not write a partial `auth.json`

### Requirement: Protected runtime paths are not touched
The Pi adapter SHALL list `sessions/`, `npm/`, `git/`, and `local-models.json` as paths
that must not be edited, printed, or committed. It SHALL treat `~/.pi/agent/auth.json` as
a secret credential file. It MAY be written only by the deterministic setup script from
`~/.agents/secrets.env`. It MUST have mode `0600`. It MUST NOT be printed or
committed. It SHALL state that it does not install Pi.

#### Scenario: Bootstrap runs on a host with Pi
- **WHEN** the adapter audits `~/.pi/agent`
- **THEN** it does not modify `sessions/`, `npm/`, `git/`, or `local-models.json`
- **AND** it does not print `auth.json` contents
- **AND** it fails closed with a manual install instruction when `pi` is absent

### Requirement: Verification is read-only
The Pi adapter SHALL use read-only verification commands such as `pi --version`,
`pi --list-models`, `pi mcp list --json`, `pi list`, directory listings, and in-session
`/mcp` and `/skill:<name>` commands. It SHALL NOT run login, logout, remove, or update
commands during verification.

#### Scenario: Verify configured MCP servers
- **WHEN** the user runs the verification step
- **THEN** the adapter runs `pi mcp list --json`
- **AND** it reports connection state and tools without writing configuration files

### Requirement: Protocol adapter index lists Pi
`shared/bootstrap/references/toolkits-initial-setup/protocol.md` SHALL list four harness
adapters in its adapter index table, including Pi, and SHALL include Pi in its harness
selection references.

#### Scenario: Adapter index is read
- **WHEN** a reader opens the adapter index in `protocol.md`
- **THEN** the table lists Claude Code, Cursor, OpenCode, and Pi
- **AND** the prose states that four harness adapters ship
