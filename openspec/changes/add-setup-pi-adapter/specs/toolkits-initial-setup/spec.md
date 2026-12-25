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
configuration destinations. It SHALL require explicit human approval before any write
outside the active workspace.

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
The Pi adapter SHALL reference environment variable names only and SHALL NOT write secret
values. It SHALL point to `~/.agents/llm-providers.toml` as a non-secret provider and
model source when that file exists.

#### Scenario: Provider map exists
- **WHEN** `~/.agents/llm-providers.toml` exists
- **THEN** the adapter reads provider names, model IDs, and environment variable names
  from it
- **AND** it proposes `defaultProvider` or `defaultModel` settings with a HITL diff
- **AND** it does not read or print `auth.json`

### Requirement: Protected runtime paths are not touched
The Pi adapter SHALL list `auth.json`, `sessions/`, `npm/`, `git/`, and
`local-models.json` as paths that must not be edited, printed, or committed. It SHALL
state that it does not install Pi.

#### Scenario: Bootstrap runs on a host with Pi
- **WHEN** the adapter audits `~/.pi/agent`
- **THEN** it does not modify `auth.json`, `sessions/`, `npm/`, `git/`, or
  `local-models.json`
- **AND** it fails closed with a manual install instruction when `pi` is absent

### Requirement: Verification is read-only
The Pi adapter SHALL use read-only verification commands such as `pi --version`,
`pi mcp list --json`, `pi list`, directory listings, and in-session `/mcp` and
`/skill:<name>` commands. It SHALL NOT run login, logout, remove, or update commands during
verification.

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
