# posthog-stitch-credentials Specification

## Purpose
Per-workspace credential resolution for the PostHog and Stitch MCP
servers, identical in shape to Linear, Slack, and Notion.

## ADDED Requirements

### Requirement: PostHog per-workspace config resolution
The PostHog server SHALL resolve `{key, host, projectId}` per call:
explicit `workspace` alias from
`~/.config/posthog/credentials.toml` (override
`POSTHOG_CREDENTIALS_FILE`) when given, else the legacy env vars
(`POSTHOG_PERSONAL_API_KEY`, `POSTHOG_HOST`, `POSTHOG_PROJECT_ID`),
else the TOML `default` alias. Host defaults to
`http://localhost:8000` and project id to `"1"` when neither source
sets them. Error text SHALL NOT contain token values.

#### Scenario: Explicit alias fully determines the target
- **WHEN** a tool is called with `workspace: "prod"` and the TOML holds `prod`, `prod_host`, and `prod_project_id`
- **THEN** the request goes to that host and project with that alias key, regardless of env values

#### Scenario: Legacy env install unchanged
- **WHEN** no workspace is passed and the three env vars are set
- **THEN** calls behave exactly as before this change

#### Scenario: Unknown alias lists names only
- **WHEN** a tool is called with an alias absent from the TOML
- **THEN** the call fails naming available aliases and no token value appears in the error

### Requirement: Stitch per-workspace project resolution
The Stitch server SHALL resolve the GCP quota project (and default
Stitch project) per call: explicit `workspace` alias from
`~/.config/stitch/credentials.toml` (override
`STITCH_CREDENTIALS_FILE`), else `STITCH_GCP_PROJECT` env, else the
TOML `default` alias. The access token SHALL still be minted per
call via `gcloud auth print-access-token`; no static token is stored.
An explicit tool `projectId` parameter SHALL win over any resolved
default.

#### Scenario: Alias supplies quota project
- **WHEN** `callStitch` runs with `workspace: "client-a"` and the TOML holds `client-a_gcp_project`
- **THEN** the `X-Goog-User-Project` header uses that project even when the env var is unset

#### Scenario: Missing config fails closed before network
- **WHEN** neither env nor TOML supplies a GCP project
- **THEN** the call throws naming `STITCH_GCP_PROJECT` and attempts no fetch
