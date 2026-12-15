# notion-multi-workspace Specification

## Purpose
Local stateless ViteMCP server for lossless Notion extraction, with
per-workspace credential resolution identical in shape to the Linear
and Slack servers.

## ADDED Requirements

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
