# Design

## Context

Current state (`shared/mcp/google-workspace-apps/google-for-rclone.ts`, 177
lines, hand-rolled JSON-RPC over stdio):

- `loadRemote()` runs at startup and its result is never used; all five tools
  hardcode `gdrive:` in `execSync` template strings (lines 122/131/142/152/162).
- Paths and the OAuth `client_secret` (from `google-oauth-client.json` via
  `getCreds()`) are interpolated into a shell command — injection-prone and
  secret visible in `ps`.
- Two different config paths are consulted (`~/.config/google-workspace/
  rclone.conf` for commands, `~/.config/rclone/rclone.conf` for the dead
  resolution); `verify()` fabricates its success string; a missing config
  launches interactive `rclone config` at startup; two empty `catch {}`.
- Local reality on the reference machine: both rclone.conf files define one
  `[gdrive]` section with only `type`/`token`/`team_drive` (no own
  `client_id`), so today the remote uses rclone's shared client — which
  rclone.org/drive and the 2026-07-06 forum announcement say stops working
  during 2026. Per-remote own `client_id`/`client_secret` in the section plus
  `rclone config reconnect <remote>:` is the documented migration.

The purge (PR #200) removed this server from the canonical set; it sits on
`docs/docusaurus-site-standards`. This change is stacked on that branch
(PR base = `docs/docusaurus-site-standards`) because both edit the canonical
set wiring (`mcp.js`, installers, setup adapter).

## Goals / Non-Goals

**Goals:**

- Restore the five Drive operations as a stateless viteMCP+zod server with
  per-call remote resolution, matching the linear/slack multi-workspace shape.
- Eliminate shell interpolation and argv secrets; keep backward-compatible
  behavior for existing single-remote deployments.
- Re-register as the seventh canonical viteMCP server across bootstrap,
  installers (sh + ps1), publish pipeline, and live harness configs.

**Non-Goals:**

- Reimplementing Google Drive API/OAuth in the server — rclone stays the
  engine and owns tokens per remote.
- Migrating users' rclone.conf sections to own `client_id` (documented in
  README as a required user step before the shared client retires).
- Renaming the source folder; the registered name changes only.
- Touching the legacy setup helpers in the folder (`setup-oauth*.sh`,
  `setup-oauth-qt.py`, `gdrive.sh`) beyond README pointers.

## Decisions

1. **Plain JS `server.js` on `@vitemcp/server` + `zod`, template = slack/
   linear servers.** Alternative TS + `tsx` (social-media-ads-mcp shape)
   rejected: it forces a tsx runtime in the global install dest, while the
   other five canonical servers run via plain `node server.js`. Hand-rolled
   JSON-RPC rejected outright (that is what is being replaced).
2. **rclone remains the engine.** Direct Drive API would duplicate OAuth
   client management that rclone already does per remote (its docs put
   `client_id`/`client_secret`/`token` in the remote section).
3. **`remote` parameter named after rclone's own term**, validated by zod
   regex `^[A-Za-z0-9_-]+$` and re-validated against parsed section names.
   A `workspace` alias map was considered and rejected (YAGNI; remotes are
   user-named sections).
4. **Resolution precedence:** explicit param > `RCLONE_REMOTE` env >
   `.rclone-config.json` `remote` > single defined remote > UserError
   listing names. No silent first-remote pick when several exist.
5. **Config path (one, per call):** `RCLONE_CONFIG` env >
   `~/.config/google-workspace/rclone.conf` >
   `~/.config/rclone/rclone.conf`. Binary: `RCLONE_BIN` env >
   `~/.local/bin/rclone` > `rclone` on PATH.
6. **Credentials: section only, zero injection.** Early design had a
   fallback injecting `google-oauth-client.json` via child env; live
   verification killed it: the reference machine's stored token was issued
   under rclone's shared client, and forcing the JSON's own client makes
   refresh fail `unauthorized_client`, while the section alone works
   (exit 0 with rclone's shared-client retirement NOTICE). The server
   therefore injects nothing; users who need custom credentials put them in
   the section (preferred, per rclone guidance) or in the harness env as
   `RCLONE_DRIVE_CLIENT_ID`/`RCLONE_DRIVE_CLIENT_SECRET`, which rclone
   honors natively — matching client to token issuer is the user's config
   responsibility, exactly as with plain `rclone` CLI usage.
7. **`copyto`/`deletefile` for single-file ops.** The old `copy` treated the
   destination as a directory (upload default created a folder named like
   the file) and `delete` on a file path deletes contents, not the file.
   Exact-file semantics match the tool descriptions and the command doc.
8. **Pure exported helpers** (`loadRemotes`, `resolveRemote`,
   `buildRcloneArgs`, `runRclone` with injectable runner) so `node --test`
   covers resolution, argv safety, and credential-path selection without
   network or a real token — same pattern as slack/linear tests.

## Risks / Trade-offs

- **Shared-client retirement:** until a remote's section gains its own
  `client_id`/`client_secret` + reconnect, it depends on rclone's shared
  client (stops during 2026). Mitigated by the env fallback (existing
  deployments keep their own client working) and README migration steps.
- **Advanced Protection accounts:** forum reports own unverified clients may
  be blocked for sensitive `drive` scope under APP. Out of server scope;
  noted in README as a known platform constraint.
- **Deployments on the old global-client setup:** remotes that relied on
  the old server's argv `--drive-client-id/secret` stop getting that client
  injected. If their stored token was issued under that client, they must
  either put `client_id`/`client_secret` in the section + `rclone config
  reconnect`, or set `RCLONE_DRIVE_*` in the harness env. Verified live:
  forcing a mismatched client breaks refresh, so no injection is the only
  safe default.
- **`copyto` semantics change** vs the old server: downloads/uploads now
  target the exact path given. Callers passing directory paths to `upload`
  get file semantics; the `gdrive-mcp` command doc is updated accordingly.
