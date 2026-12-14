# google-apps-multi-workspace Specification

## Purpose
Stateless viteMCP+zod MCP server that exposes Google Drive file operations
through rclone, resolving the rclone remote (Google account/workspace) per
tool call instead of fixing one remote at startup.

## ADDED Requirements

### Requirement: Per-call remote resolution

Each tool SHALL accept an optional `remote` parameter (zod string matching
`^[A-Za-z0-9_-]+$`) naming a section of the rclone config file. When omitted,
the server SHALL resolve in this order: `RCLONE_REMOTE` env, then the
`remote` field of `~/.config/google-workspace/.rclone-config.json`, then the
single remote defined in the config file. If the config defines several
remotes and no source selects one, the call SHALL fail with a UserError
listing the available remote names.

#### Scenario: Explicit remote wins
- **WHEN** a tool is called with `remote: "gdrive-team"` and that section exists in the rclone config
- **THEN** the operation targets `gdrive-team:` regardless of env or config-file defaults

#### Scenario: Single remote is the default
- **WHEN** no `remote` param, env, or config-file field is present and the config defines exactly one remote
- **THEN** that remote is used

#### Scenario: Ambiguous default fails listing names
- **WHEN** no source selects a remote and the config defines more than one
- **THEN** the call fails naming the available remotes and asking for the `remote` parameter, without any rclone execution

#### Scenario: Unknown remote is rejected before execution
- **WHEN** the requested or defaulted remote is not a section of the rclone config
- **THEN** the call fails naming the available remotes and `rclone` is never executed

### Requirement: Shell-free rclone execution with exact file semantics

The server SHALL execute rclone via `execFile` with an argv array (no shell
string interpolation). Path arguments SHALL each remain a single argv element
even when they contain spaces or shell metacharacters. Single-file transfer
and deletion SHALL use `copyto`/`deletefile` so the destination path is the
exact file, not a directory.

#### Scenario: Metacharacters in paths stay one argv element
- **WHEN** `upload` is called with a `srcPath` containing spaces and `$(...)`
- **THEN** the built argv contains that path as one element and no shell interprets it

#### Scenario: Upload destination is the exact file path
- **WHEN** `upload` runs with `remotePath: "docs/a.txt"`
- **THEN** rclone receives `copyto <srcPath> <remote>:docs/a.txt`

### Requirement: Credentials stay out of argv and logs

The server SHALL NOT pass `client_id`/`client_secret` as rclone CLI flags and
SHALL NOT include credential values in result or error text. When the target
remote's section defines no `client_id`, the server MAY fall back to
`~/.config/google-workspace/google-oauth-client.json`, injecting the values
into the child process environment as `RCLONE_DRIVE_CLIENT_ID` /
`RCLONE_DRIVE_CLIENT_SECRET` only.

#### Scenario: Section credentials take precedence without injection
- **WHEN** the remote section already defines `client_id`
- **THEN** the child environment receives no injected client credentials

#### Scenario: Fallback injects by env, never argv
- **WHEN** the remote section has no `client_id` and the OAuth client JSON exists
- **THEN** argv contains no credential values and the child env contains the two `RCLONE_DRIVE_*` keys

#### Scenario: Errors never leak secrets
- **WHEN** rclone exits non-zero
- **THEN** the surfaced error contains rclone's stderr (bounded) and no credential values from config files

### Requirement: No startup side effects

Importing or starting the server SHALL NOT execute rclone, launch an
interactive `rclone config`, or fabricate verification output. Missing
binary or config SHALL surface as a per-call UserError naming what is missing.

#### Scenario: Missing config fails per call, not at boot
- **WHEN** the rclone config file does not exist and a tool is called
- **THEN** the server (already started) returns a UserError naming the expected config path

### Requirement: Canonical registration

The server SHALL be registered in the canonical MCP set under the name
`google-apps-multi-workspace`, sourced from `shared/mcp/google-workspace-apps/`,
so installers and the publish pipeline treat it as the seventh stateless
viteMCP server.

#### Scenario: Canonical set includes the server
- **WHEN** `canonicalServers()` is evaluated
- **THEN** it contains `google-apps-multi-workspace` pointing at `google-workspace-apps/server.js` in the global MCP destination
