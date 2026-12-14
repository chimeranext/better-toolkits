# Proposal

## Why

`google-workspace-apps` was removed from the canonical MCP set by the
viteMCP-only purge because its server (`google-for-rclone.ts`) is hand-rolled
JSON-RPC with no zod, resolves a single remote at startup — and that
resolution is dead code: the five tools hardcode `gdrive:` — and builds shell
command strings interpolating paths and the OAuth `client_secret` on the argv.

Meanwhile Google is retiring rclone's shared Drive `client_id` during 2026
(rclone.org/drive, forum announcement 2026-07-06): each remote must carry its
own `client_id`/`client_secret` in its rclone.conf section and be reconnected.
The old server's global `--drive-client-id/secret` argv injection is the
opposite of that direction and leaks the secret via `ps`.

Restore the capability as a stateless viteMCP+zod server that resolves the
rclone remote per tool call (multi-workspace, like linear/slack) and leaves
credentials to per-remote rclone config, with a backward-compatible fallback
to the existing `google-oauth-client.json` injected via child env only.

## What Changes

- Replace `shared/mcp/google-workspace-apps/google-for-rclone.ts` with
  `server.js` on `@vitemcp/server` + `zod` (same five tools: `upload`,
  `list`, `download`, `delete`, `mkdir`, each with an optional validated
  `remote` parameter). Delete the TypeScript server; drop `@opencode/plugin`.
- Remote resolution per call: explicit `remote` param > `RCLONE_REMOTE` env >
  `~/.config/google-workspace/.rclone-config.json` `remote` > the single
  remote in the config > error listing available remote names. Unknown
  remotes are rejected against the sections in the rclone config file.
- Shell-free execution: `execFile` with an argv array built by a pure,
  exported `buildRcloneArgs()`; single-file ops use `copyto`/`deletefile` so
  the destination is the exact file path. No startup side effects (no
  fabricated verify, no interactive `rclone config`).
- Credentials: never on argv or logged, and never injected by the server:
  only each remote's own section in rclone.conf counts (per rclone guidance).
  A live check proved that forcing the legacy `google-oauth-client.json`
  client breaks token refresh (`unauthorized_client`) for tokens issued
  under rclone's shared client, so that file is no longer read.
- Re-register the server in the canonical set as `google-apps-multi-workspace`
  (7th stateless viteMCP server): bootstrap `canonicalServers()`, installers
  (opencode/cursor sh + ps1), publish script + tarball, setup docs, repo
  `opencode.json`, and the `gdrive-mcp` command doc.
- Registered name `google-apps-multi-workspace`; source folder stays
  `shared/mcp/google-workspace-apps` (same pattern as
  `linear-chimeranext` folder -> `linear-multi-workspace` name).

## Capabilities

### New Capabilities
- `google-apps-multi-workspace`: stateless viteMCP server over rclone with
  zod-validated tools and per-call remote (workspace) resolution.

### Modified Capabilities
- `publish-better-toolkits-update`: the published MCP tarball set grows from
  six to seven servers (google-workspace-apps restored).

## Impact

- Code: `shared/mcp/google-workspace-apps/` (server, package, tests, README),
  `shared/bootstrap/cli/lib/mcp.js` + test, setup-opencode adapter,
  `apps/web/public/install-{opencode,cursor}.sh`, `install-cursor.ps1`,
  `shared/bootstrap/scripts/publish-better-toolkits-update.sh` + adapter,
  `apps/web/public/mcp/google-workspace-apps.tar.gz`, repo `opencode.json`,
  `toolkits/make-no-mistakes-toolkit/commands/gdrive-mcp.md`.
- Runtime: rclone binary remains the engine; users keep their existing
  remotes. Migration note: remotes should gain their own section
  `client_id`/`client_secret` and `rclone config reconnect <remote>:` per
  rclone guidance (shared client stops working during 2026).
- Stacked on PR #200 (`docs/docusaurus-site-standards`, base branch for this
  PR) because it edits the same canonical-set files that #200 reduces to six.
