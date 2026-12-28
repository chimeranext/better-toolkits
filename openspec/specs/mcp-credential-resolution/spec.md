# mcp-credential-resolution Specification

## Purpose

Define how local MCP servers resolve workspace credentials without storing literal secrets in TOML config files. TOML holds env var names only; secret values come from process environment or the agent secret store (`~/.agents/secrets.env`).

## Requirements

### Requirement: TOML credential files store env var names only

Credential TOML files (`~/.config/notion/credentials.toml`, `~/.config/linear/credentials.toml`, `~/.config/slack/tokens.toml`, `~/.config/posthog/credentials.toml`, `~/.config/ads/credentials.toml`) SHALL store env var NAME references for secret-bearing fields, not literal secret values.

Non-secret selector/config fields (for example `default`, PostHog `*_host`, PostHog `*_project_id`) MAY remain as plain values.

#### Scenario: Literal secret in TOML is rejected

- **WHEN** a secret-bearing TOML field contains a literal token/secret value instead of an env var name
- **THEN** the resolver fails with a clear error stating an env var NAME is required
- **AND** the error does not print the secret value

### Requirement: Credential resolution order

For a credential referenced by an env var name, resolvers SHALL resolve in this order:
1. process environment variable
2. `~/.agents/secrets.env` (dotenv `export NAME=value` / `NAME=value`, no shell execution)
3. TOML alias field resolved as an env var name (then resolved via 1-2)

Direct provider env vars (e.g. `NOTION_API_KEY`, `LINEAR_API_KEY`, `SLACK_BOT_TOKEN`, `POSTHOG_PERSONAL_API_KEY`, ads `MEDIA_BUYER_*`) remain supported as the highest-priority direct env path.

#### Scenario: Secret resolved from secrets.env

- **WHEN** the referenced env var is not set in process env but is present in `~/.agents/secrets.env`
- **THEN** the resolver returns the secret value from `~/.agents/secrets.env`

#### Scenario: Missing secret fails closed

- **WHEN** a referenced env var name cannot be resolved from process env or `~/.agents/secrets.env`
- **THEN** the resolver fails with an error naming the missing env var name
- **AND** no secret value is emitted

### Requirement: No secret leakage

Resolvers and tool errors SHALL NOT print secret values. Errors may name the workspace alias, source file path, and missing env var NAME.
