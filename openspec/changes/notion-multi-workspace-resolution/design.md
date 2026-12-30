# Design

## Context

Current state (`shared/mcp/notion-multi-workspace/server.js`): `token()`
reads `process.env.NOTION_API_KEY` and throws a `UserError` when
unset. Every API call (`api`, `paged`, `listChildren`, `queryDb`,
`fetchTree` and its inner closures) goes through that one token.
There is no workspace parameter on either tool.

The sibling servers already implement the target pattern twice:

- Linear (`shared/mcp/linear-multi-workspace/server.js`):
  `loadLinearCredentials()` parses a flat TOML at
  `~/.config/linear/credentials.toml` (override
  `LINEAR_CREDENTIALS_FILE`); `resolveLinearKey(workspace)` resolves
  explicit -> `LINEAR_API_KEY` env -> TOML `default`, and throws
  `Unknown Linear workspace "x" (available: …)` without values.
  `gql(..., { workspace })` threads it; every tool exposes the param.
- Slack (`shared/mcp/slack-multi-workspace/server.js`): same shape with
  `~/.config/slack/tokens.toml` and `SLACK_TOKENS_FILE`.

Notion integrations are scoped to one workspace each, so a second
workspace is unreachable until its own integration token exists and
the server can select it. Live proof (2026-12-15): a company
workspace database returns `404 object_not_found` naming the
personal integration, while the same call shape works where the
token's integration is shared.

## Goals / Non-Goals

**Goals:**

- Identical resolution semantics to Linear/Slack: same TOML shape,
  same env override name pattern, same error style.
- Backward compatibility: installs with only `NOTION_API_KEY` in the
  environment (wrapper-sourced from `mcp-secrets.env`) behave
  exactly as before when no `workspace` is passed.

**Non-Goals:**

- Creating integrations in any workspace (user action in the Notion
  UI) or writing any real token into the TOML (user edits the file
  in their own terminal).
- Changing tool outputs, recursion, or throttling.
- Renaming the server or its tools.

## Decisions

### D1: Mirror the Linear loader verbatim in shape

`credentialsFile()` reads `NOTION_CREDENTIALS_FILE` or defaults to
`~/.config/notion/credentials.toml`. `loadNotionCredentials()` uses
the same tolerant flat parser: lines `key = "value"`, no tables,
missing file yields `{}`. `resolveNotionKey(workspace)` implements
explicit -> env -> TOML default, else a `UserError` that names the
env var and the file path. Unknown explicit names list available
aliases only.

### D2: Thread workspace through the call chain explicitly

`api(path, opts, fetchFn, workspace)` reads `token(workspace)`.
`paged`, `listChildren`, and `queryDb` gain a trailing `workspace`
argument; `fetchTree` gains a `workspace` option captured by its
inner closures (`kindOf`, `fetchPage`, `fetchDatabase`). No global
mutable "current token" state: stateless per call, like the
siblings.

### D3: Tests mirror the Linear suite

Temp TOML via `NOTION_CREDENTIALS_FILE`, env vars saved and restored
per case, dummy `ntn_…` values asserted absent from error text, plus
one mocked-fetch case proving the selected workspace token reaches
the `Authorization` header on every call.

## Risks

- Users may put the same token under several aliases; harmless.
- A workspace alias present in TOML whose integration was not
  invited to a page still returns Notion 404s. That is Notion's
  sharing model, surfaced by the API error verbatim, not masked.
- The wrapper script keeps sourcing `mcp-secrets.env` for the legacy
  env fallback. Both credential sources coexist by design, exactly
  as with Linear.
