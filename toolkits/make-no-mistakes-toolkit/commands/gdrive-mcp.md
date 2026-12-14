---
description: List GDrive root via the google-apps-multi-workspace MCP (viteMCP+zod over rclone). Per-call remote resolution (remote param > RCLONE_REMOTE env > .rclone-config.json > single configured remote); section-only credentials in rclone.conf, zero injection (forcing a mismatched client breaks refresh with unauthorized_client); execFile argv execution, no shell strings.
argument-hint: "[optional: folder path or remote name]"
priority: 70
---

# /gdrive-mcp — GDrive list via google-apps-multi-workspace

Mechanism (`shared/mcp/google-workspace-apps/server.js`, viteMCP + zod):
- Remote resolution is per tool call, never at startup: `remote` parameter >
  `RCLONE_REMOTE` env > `remote` field of
  `~/.config/google-workspace/.rclone-config.json` > the single remote in
  the rclone config (`RCLONE_CONFIG` env >
  `~/.config/google-workspace/rclone.conf` > `~/.config/rclone/rclone.conf`).
- Execution is `execFile` with an argv array built by `buildRcloneArgs()`;
  single-file ops use `copyto`/`deletefile` (exact file paths).
- Credentials live only in the remote's rclone.conf section. The server
  injects nothing into the child env and never puts secrets on argv or in
  results/errors. The legacy `google-oauth-client.json` is not read.
- `gdrive.sh` (same folder) is the read-only diagnostic wrapper: resolves
  the remote the same way and runs `rclone ls <remote>:`.

Evidence (2026-12-13, reference machine):
- `resolveRemote(undefined)` -> `gdrive` (single remote in
  `~/.config/google-workspace/rclone.conf`; section has no `client_id`, so
  rclone's shared client applies and prints its retirement NOTICE).
- Dogfood through the installed server code paths: `list` OK (62 root
  entries), `copyto` upload of a temp file, `copyto` download back
  (`content_match=true`), `deletefile` cleanup (to trash, rclone default).
- Unit tests: 15 pass (`node --test test/` in the server folder) covering
  resolution precedence, ambiguous/unknown remote rejection, argv safety
  for metacharacter paths, and env passthrough with zero injection.
- Negative control: forcing the legacy oauth-json client (old server +
  first viteMCP draft) fails token refresh with `unauthorized_client`
  while the section alone succeeds — the reason zero injection is the
  rule. Migration to own-client-per-remote + `rclone config
  reconnect <remote>:` is documented in the server README.
