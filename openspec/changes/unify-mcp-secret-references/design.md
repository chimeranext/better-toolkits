# Design

## Context

The `agent-secret-store` change standardized one secret store
(`~/.agents/secrets.env`, 0600) plus a non-secret TOML registry
that references variables by name (`api_key_env`). The MCP
multi-workspace changes (`notion-multi-workspace-resolution`,
`ads-credentials`, `posthog-stitch-credentials`) instead store
literal token values in per-service TOMLs under `~/.config/`.
Both patterns are implemented and tested today. This change
aligns the MCP servers to the secret-store pattern.

## Decisions

### D1 — Reference shape

A secret field value that matches `^[A-Z_][A-Z0-9_]*$` is an env
var name reference. Anything else in a secret field is a literal
secret and is rejected. Error text names the field, the suggested
env var, and the secrets file; it never echoes the stored value.

Suggested names derive from the alias:

| Server | Field | Suggested env var |
| --- | --- | --- |
| notion | `<alias>` | `NOTION_<ALIAS>_API_KEY` |
| linear | `<alias>` | `LINEAR_<ALIAS>_API_KEY` |
| slack | `<alias>` | `SLACK_<ALIAS>_BOT_TOKEN` |
| posthog | `<alias>` | `POSTHOG_<ALIAS>_API_KEY` |
| ads | `<alias>_<network>_<field>` | `ADS_<ALIAS>_<NETWORK>_<FIELD>` uppercased |

Non-secret fields (PostHog `_host`, `_project_id`; Stitch
`_gcp_project`, `_project_id`) are configuration identifiers and
stay literal.

### D2 — Lookup source

Resolved in this order per reference: process environment, then
the secrets.env file parsed without shell execution (plain
`KEY=value` / `export KEY=value` lines, optional surrounding
quotes). File path: `AGENT_SECRETS_ENV_FILE` override, else
`~/.agents/secrets.env`. Reading the file per call mirrors how
the servers already re-read their TOML per call, and it works
when the OpenCode server process started before the secret was
sourced into its environment.

### D3 — Resolution order per server

Explicit `workspace` alias (reference lookup) → legacy env var
(single-token installs keep working) → TOML `default` alias
(reference lookup). Ads keeps its documented precedence with
per-call credentials on top and the legacy JSON config at the
bottom. Unknown alias errors list alias names only.

### D4 — Migration for existing installs

A literal value fails closed with a migration hint, so no
install silently keeps working on a literal. Migration per
machine: move the value into `~/.agents/secrets.env` under the
suggested name (owner terminal or secret-use flow, never chat),
rewrite the TOML entry to the env var name, keep both files
0600. This change migrates the reference machine's Notion entry
and proves resolution through the secrets file.

### D5 — Living specs only

New work edits `openspec/specs/` files directly, in the same PR.
This change creates NO delta specs under `openspec/changes/` and
no archive step exists. The corrected `opsx-sync-apply` engine
remains only for legacy changes that still carry deltas, and it
never archives.

## Risks

- Breaking change for every existing multi-workspace TOML with
  literal tokens. Mitigated by fail-closed errors that name the
  exact env var to create; no silent fallback keeps literals.
- Servers that read only `process.env` would miss secrets added
  after the OpenCode server started. Mitigated by the file
  fallback in D2.
- Test fixtures across five servers encode literals today and
  must move to references plus test env vars.

## Verification

- `node --test test/` green in notion, linear, slack, posthog.
- Ads credentials test green under its existing runner.
- New tests per server: reference resolved from process env,
  reference resolved from secrets.env file, literal rejected
  without echoing the value.
- Marketplace version check passes for the touched range.
