# Design

## Context

Current resolution (`src/platform/credentials.ts`, design D7 in its
header): env vars (`MEDIA_BUYER_<NETWORK>_ACCESS_TOKEN`, plus
`MEDIA_BUYER_GOOGLE_DEVELOPER_TOKEN`) merge over a legacy JSON config
at `~/.config/media-buyer-toolkit/credentials.json` (mode 0600), and
per-call `credentials` merge over both. Field sets are tiny:
`access_token` everywhere, plus `developer_token` for Google (YouTube
resolves through the Google adapter). The router resolves once per
operation; adapters only probe with `status()` calls.

The sibling pattern (Linear/Slack/Notion/PostHog/Stitch): flat TOML
at `~/.config/<service>/credentials.toml` (Slack: `tokens.toml`),
one alias per workspace, optional `default`, resolution
explicit -> legacy env -> TOML default, unknown alias lists names.

## Goals / Non-Goals

**Goals:**

- Ads joins the pattern without breaking any existing layer:
  per-call credentials still win field-wise, env installs behave
  identically, the JSON config keeps working as the lowest layer.
- One seam: all resolution stays inside `resolveCredentials`, so
  router, adapters, status probes, and redaction inherit TOML
  support together.

**Non-Goals:**

- Deleting the legacy JSON config layer or env vars (migration is
  additive; removal would break existing installs).
- Per-network TOML files. One file, alias+network+field keys,
  matches the flat sibling shape.
- Changing Ads tool names, networks, or guardrails.

## Decisions

### D1: TOML keys are `<alias>_<network>_<field>`

An alias is one startup, vertical, or project bundle on the consumer
machine. It may define any subset of the six networks (`meta`,
`tiktok`, `linkedin`, `google`, `youtube`, `spotify`); bundles never
leak fields into each other. YouTube operations resolve through the
Google adapter (existing behavior), so they consume the alias
`google` keys through the router; a direct `youtube` network
resolution reads `<alias>_youtube_<field>` keys. Unknown-alias
errors distinguish a truly unknown alias from an alias with no
credentials for the requested network, listing only the aliases
that define that network.

Field names reuse the resolver's normalized vocabulary
(`access_token`, `developer_token`), nets reuse the network enum
(`meta`, `tiktok`, `linkedin`, `google`, `youtube`, `spotify`).
Alias discovery for error messages collects bases from
`<alias>_<network>_access_token` keys. A workspace counts as known
for a network when it defines at least one field for that network;
partial bundles merge with lower layers field-wise, and a still-
missing required field reports `missing` as today.

### D2: Precedence is layered merge, not replacement

`merged = {...jsonConfig, ...tomlDefault, ...env, ...tomlExplicit,
...perCall}`. This preserves every existing guarantee (per-call
wins, env beats JSON) and slots the sibling order
(explicit -> env -> default) into the middle. `source` attribution
extends with `"toml"`: call > explicit TOML > env > default TOML >
config, matching which layer supplied a required field.

### D3: Unknown workspace is a first-class error

Explicit alias with zero fields for the requested network throws
before merging: `Unknown Ads workspace "<alias>" for network
<network> (available: <aliases>)`, carrying `missing` =
requiredFields and `source = "toml"` so the router's existing
`not_configured` mapping keeps working. The router rethrows this
message verbatim instead of rebuilding it from missing fields.

### D4: Redaction covers the new layer

`allSecretValues()` also collects TOML values for
`*_access_token` / `*_developer_token` keys longer than 8 chars,
same heuristic as the JSON layer, so router redaction cannot leak
a TOML token through a downstream error.

## Risks

- Alias names containing `_meta_` etc. could confuse base parsing;
  discovery only needs best-effort names for an error message.
- Tests must isolate `XDG_CONFIG_HOME` (legacy JSON path) and
  `ADS_CREDENTIALS_FILE` to temp dirs, or a developer machine TOML
  could leak into cases. The new suite pins both.
