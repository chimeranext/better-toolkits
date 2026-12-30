# Proposal

## Why

Jidoka stop (2026-12-15): the credential map documented PostHog and
Stitch as "env-only by design". That was wrong. Env-only credential
resolution is leftover design debt, not a decision: Linear, Slack,
Google Drive, Gmail, and now Notion all resolve per-workspace
credentials from files with a documented default path, while
PostHog (`POSTHOG_HOST`, `POSTHOG_PERSONAL_API_KEY`,
`POSTHOG_PROJECT_ID`) and Stitch (`STITCH_GCP_PROJECT`,
`STITCH_PROJECT_ID`) still read loose environment variables. Agents
cannot discover where those credentials live, and several PostHog
instances or Stitch projects cannot be selected per call.

## What Changes

- PostHog: resolve `{key, host, projectId}` per workspace from
  `~/.config/posthog/credentials.toml` (flat keys: `<alias>`,
  `<alias>_host`, `<alias>_project_id`, plus `default`). Override:
  `POSTHOG_CREDENTIALS_FILE`. The three tools accept `workspace`.
  Legacy env vars remain the fallback when no workspace is passed.
- Stitch: resolve `{gcpProject, projectId}` per workspace from
  `~/.config/stitch/credentials.toml` (flat keys `<alias>_gcp_project`,
  `<alias>_project_id`, plus `default`). Override:
  `STITCH_CREDENTIALS_FILE`. The access token is still minted per
  call via `gcloud auth print-access-token`; the TOML stores project
  configuration, not a static token. `get_screen` accepts
  `workspace`; an explicit `projectId` parameter still wins.
- Update the credential SSOT (`shared/bootstrap/agents/better.md`)
  and its `AGENTS.md` mirror: PostHog and Stitch move from the
  env-only note into the table. Ads stays per-call credentials, as
  flagged nowhere; it has no server-side store by design.

## Capabilities

### New Capabilities
- `posthog-stitch-credentials`: per-workspace credential resolution
  for the PostHog and Stitch MCP servers, same shape as Linear,
  Slack, and Notion.

### Modified Capabilities
- None. Registration and tool names are unchanged.

## Impact

- Code: `shared/mcp/posthog-multi-workspace/`,
  `shared/mcp/stitch-multi-workspace/`, credential SSOT docs.
- Runtime: existing env-only installs keep working (env fallback).
  Multi-instance setups gain a TOML file written by the user.
- Stacked on PR #224 (`feat/notion-multi-workspace`) because both
  changes edit the credential SSOT docs. Retarget after it merges.
