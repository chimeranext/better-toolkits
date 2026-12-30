# mcp-credential-resolution Specification

## Purpose

Define how local MCP servers resolve workspace credentials without storing literal secrets in TOML config files. TOML holds non-secret pointers/config only; secret values come from the agent secret store (`~/.agents/secrets.env`) via the SCS slot->alias macro model.

## Requirements

### Requirement: TOML credential files are non-secret pointers

Credential TOML files (`~/.config/notion/credentials.toml`, `~/.config/linear/credentials.toml`, `~/.config/slack/credentials.toml`, `~/.config/posthog/credentials.toml`) SHALL store non-secret config only.

TOML MUST declare:
- `secrets_env` (or `secrets_file`): path to the secrets env file (default pointer; env override `AGENTS_SECRETS_ENV_FILE` allowed).
- `default`: default workspace alias (optional but recommended).
- Slot-to-alias mapping entries: `<PREFIX>WORKSPACE<N> = "<alias>"` (slot -> alias).

TOML MAY contain non-secret per-alias config (for example PostHog `<alias>_host`, `<alias>_project_id`, Stitch project fields).

TOML MUST NOT contain literal secret values.

#### Scenario: Literal secret in TOML is not used

- **WHEN** a TOML file contains a value that looks like a secret
- **THEN** the resolver MUST NOT read or return it as a secret
- **AND** the resolver reads secrets only from `secrets.env` macro keys

### Requirement: Slot->alias macro resolution (default)

For a workspace alias, resolvers SHALL resolve in this order:
1. explicit `workspace` parameter selects alias
2. else TOML `default` selects alias
3. find TOML slot key matching `<PREFIX>WORKSPACE<N>` whose value equals the alias (slot -> alias)
4. build secret key from template by replacing `{SLOT}` with the slot name
5. read secret value from `secrets.env` at `secrets_env` path

The secret key is a literal macro key in `secrets.env`, for example:
- `%HOSTNAME%_MCP_LINEAR_%LINEAR_WORKSPACE01%_API_KEY=<secret>`
- `%HOSTNAME%_MCP_NOTION_%NOTION_WORKSPACE01%_API_KEY=<secret>`
- `%HOSTNAME%_MCP_SLACK_%SLACK_WORKSPACE01%_BOT_TOKEN=<secret>`
- `%HOSTNAME%_MCP_POSTHOG_%POSTHOG_WORKSPACE01%_API_KEY=<secret>`

`secrets.env` MUST NOT store the slot->alias mapping; that mapping lives in TOML.

#### Scenario: Secret resolved from secrets.env macro key

- **WHEN** TOML maps `LINEAR_WORKSPACE01 = "habitanexus"` and default is `habitanexus`
- **AND** secrets.env contains `%HOSTNAME%_MCP_LINEAR_%LINEAR_WORKSPACE01%_API_KEY=<secret>`
- **THEN** the resolver returns the secret value from secrets.env

#### Scenario: Missing slot mapping fails closed

- **WHEN** no TOML `<PREFIX>WORKSPACE<N>` slot maps to the requested alias
- **THEN** the resolver fails with an error naming the alias and available aliases
- **AND** no secret value is emitted

#### Scenario: Missing secret key fails closed

- **WHEN** the slot mapping exists but the macro secret key is missing in secrets.env
- **THEN** the resolver fails with an error naming the missing macro key
- **AND** no secret value is emitted

### Requirement: Legacy env override

Direct provider env vars (e.g. `NOTION_API_KEY`, `LINEAR_API_KEY`, `SLACK_BOT_TOKEN`, `POSTHOG_PERSONAL_API_KEY`) MAY be used as a legacy override only when no explicit workspace is requested.

### Requirement: No secret leakage

Resolvers and tool errors SHALL NOT print secret values. Errors may name the workspace alias, source file path, slot name, and missing key name.
