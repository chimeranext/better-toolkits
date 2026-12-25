# Proposal

## Why

Two credential patterns coexist today. LLM provider keys follow
`unify-agent-secret-store`: `~/.agents/llm-providers.toml` holds
`api_key_env` variable names and the values live only in
`~/.agents/secrets.env` (0600). MCP multi-workspace TOMLs
(notion, linear, slack, posthog, ads) instead hold literal token
values. That splits one secret across two stores, invites drift,
and violates the secret-store rule that a TOML SHALL NOT contain
a literal `api_key`.

Issue: https://github.com/chimeranext/better-toolkits/issues/298

## What Changes

- MCP workspace TOMLs hold environment variable NAMES only
  (`alias = "NOTION_VERTIVO_API_KEY"` style), following the
  `api_key_env` reference pattern.
- Each server resolves a reference from the process environment
  first, then by parsing `~/.agents/secrets.env` (path override
  `AGENT_SECRETS_ENV_FILE`), without executing shell.
- A literal secret value in a secret field of a workspace TOML
  is rejected with an error that names the suggested env var and
  never echoes the value.
- Non-secret configuration literals stay in TOML: PostHog host
  and project id, Stitch GCP project and project id.
- Legacy single-token env vars (`NOTION_API_KEY`, `LINEAR_API_KEY`,
  `SLACK_BOT_TOKEN`, `POSTHOG_*`) keep working as fallback.
- Google Drive aliases already follow the reference pattern
  (alias map only; secrets in rclone config) and do not change.
  Stitch already stores no static token (minted per call).

## Capabilities

### Living spec files edited directly (no delta specs, no archive)

- `openspec/specs/notion-multi-workspace/spec.md` (new):
  credential resolution becomes reference-based.
- `openspec/specs/ads-multi-network-mcp/spec.md`: TOML
  workspace fields become references.
- `openspec/specs/shared-mcp/posthog-chimeranext/spec.md`:
  PostHog key becomes a reference; host and project id stay
  literal configuration.
- `openspec/specs/shared/agent-secret-store/spec.md` (new):
  MCP credential reference requirement.

### Out of Scope

- The Ads legacy JSON config layer (`credentials.json`, mode
  0600) keeps its current resolution position.
- Per-call credentials arguments keep working unchanged; they
  are runtime values, never stored in TOML.
- Installer skeleton notes update lands with the installer PR
  that creates the skeleton files.
