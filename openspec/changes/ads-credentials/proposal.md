# Proposal

## Why

The Ads MCP server is the last multi-workspace server without the
TOML credential pattern. It resolves credentials from loose
`MEDIA_BUYER_*` env vars, a legacy JSON config file, or per-call
arguments. Agents cannot discover where Ads credentials live, and
several client workspaces cannot be selected per call. Linear,
Slack, Notion, PostHog, and Stitch all resolve per-workspace
credentials from a flat TOML file with a documented default path.
Ads joins the same contract, folded into its existing central
resolver instead of a parallel mechanism.

## What Changes

- Add `~/.config/ads/credentials.toml` resolution inside
  `resolveCredentials` (the single resolver used by the router):
  flat keys `<alias>_<network>_<field>` plus a `default` alias.
  Path override: `ADS_CREDENTIALS_FILE`.
- New field-wise precedence: per-call `credentials` (unchanged,
  still highest) > explicit `workspace` alias > `MEDIA_BUYER_*`
  env > TOML `default` alias > legacy JSON config file (unchanged,
  lowest). Unknown aliases list available names for the network,
  never values.
- Add an optional `workspace` field beside `credentials` in every
  network operation schema, threaded through the router.
- `allSecretValues` (redaction) includes TOML token values.

## Capabilities

### New Capabilities
- `ads-credentials`: per-workspace Ads credential resolution from a
  flat TOML file, identical in shape to the sibling servers.

### Modified Capabilities
- None. Tool names, networks, and the legacy JSON config stay.

## Impact

- Code: `shared/mcp/social-media-ads-mcp/src/platform/credentials.ts`,
  `router.ts`, `operations.ts`, new tests under `test/`, package
  version bump to `0.2.0`, credential SSOT docs.
- Runtime: existing env and JSON setups keep working unchanged.
  Multi-client setups gain one TOML file written by the user.
- Stacked on PR #225 (`feat/posthog-stitch-credentials`) because
  both edits touch the credential SSOT docs. Retarget after merges.
