# notion-multi-workspace Specification

## Purpose

Local stateless ViteMCP server for lossless Notion extraction, with
per-workspace credential resolution identical in shape to the Linear
and Slack servers.

## Requirements

### Requirement: Creation-time auth decisions documented
The Notion MCP documentation SHALL state, next to the token setup
steps: create the integration in the developer portal with the
target workspace fixed (`spaceId`), choose the static API token
method for private automation (OAuth is reserved for the official
hosted MCP and Marketplace-style apps), and use no expiration (or a one-year window with documented
rotation) for private tokens (shorter finite expiry only when
shared widely, with manual rotation in the TOML). The same rule SHALL be summarized in the
agent profile credential SSOT and referenced from the
`notion-content-ingestion` skill protocol.

#### Scenario: Creator chooses correctly first time
- **WHEN** a user creates an integration for a new workspace following the README
- **THEN** the token lands in the TOML for that workspace alias and works with the matching `workspace` parameter without a second creation attempt

#### Scenario: Source URLs travel with the guidance
- **WHEN** a reader questions any creation claim (portal behavior, SSE migration, data-source model)
- **THEN** the README source list links the exact upstream page that proves it

### Requirement: Missing content access is an actionable owner action
The server SHALL state on every `404 object_not_found` response that
content access is not granted to the connection, that a connection
owner must grant it in the Developer Portal Content access tab or
via Add connections on the page, that no API or CLI endpoint can
grant it, and SHALL include the direct per-connection portal URL
when the API payload carries the integration id. The README SHALL
document the same mandatory manual grant next to the token steps.

#### Scenario: Consumer hits an unshared database
- **WHEN** a consumer calls `fetch_tree` or `query_database` on a page/database not yet granted to their connection
- **THEN** the error names the Content access grant, links the exact connection URL, and states that no API or CLI endpoint can grant it (no guesswork, no retry loop)

#### Scenario: Granted database works unchanged
- **WHEN** the owner grants content access in the portal
- **THEN** the same call succeeds with no server or config change

### Requirement: No obsolete secret-store references
Files under `shared/mcp/notion-multi-workspace/` SHALL NOT mention the
legacy shared secrets env file. Canonical credential location is
the per-service TOML (`~/.config/notion/credentials.toml`); the
legacy env var remains documented only as a fallback name.

#### Scenario: Folder grep is clean
- **WHEN** a reader searches the server folder for the legacy secrets filename
- **THEN** zero matches remain

### Requirement: Per-workspace credential resolution
The server SHALL resolve the Notion integration token per call in
this order: explicit `workspace` parameter from
`~/.config/notion/credentials.toml` (path override
`NOTION_CREDENTIALS_FILE`), then `NOTION_API_KEY` environment
variable, then the TOML `default` workspace. An unknown explicit
workspace SHALL fail naming the available aliases. No error text
SHALL contain a token value.

#### Scenario: Explicit workspace wins
- **WHEN** a tool is called with `workspace: "vertivo"` and the TOML holds a `vertivo` token
- **THEN** every API call for that invocation uses the vertivo token, regardless of env or default

#### Scenario: Env fallback keeps legacy installs working
- **WHEN** no workspace is passed and `NOTION_API_KEY` is set
- **THEN** calls use the env token exactly as before this change

#### Scenario: TOML default used without env
- **WHEN** no workspace is passed, `NOTION_API_KEY` is unset, and the TOML sets `default`
- **THEN** calls use the default workspace token

#### Scenario: Unknown workspace lists names only
- **WHEN** a tool is called with a workspace alias absent from the TOML
- **THEN** the call fails naming the available aliases and no token value appears in the error

### Requirement: Both tools expose workspace selection
`fetch_tree` and `query_database` SHALL each accept an optional
`workspace` parameter and SHALL thread it through every underlying
API call, including recursive child fetches.

#### Scenario: Recursive fetch stays on one workspace
- **WHEN** `fetch_tree` runs with `workspace: "vertivo"`
- **THEN** root probing, database queries, and child page/block fetches all use the vertivo token
