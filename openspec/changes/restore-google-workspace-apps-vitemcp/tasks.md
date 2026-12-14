# Tasks

## 1. ViteMCP server replacement

- [x] 1.1 Write `shared/mcp/google-workspace-apps/server.js` (viteMCP+zod, five tools with optional `remote` param, per-call resolution, `execFile` argv execution, section-only credentials, zero injection — verified live that forcing the legacy oauth-json client breaks refresh; delete `google-for-rclone.ts`)
- [x] 1.2 Update `shared/mcp/google-workspace-apps/package.json` (deps `@vitemcp/server` + `zod`, scripts start/test; drop `@opencode/plugin`) and regenerate the lockfile via `npm install`
- [x] 1.3 Rewrite `shared/mcp/google-workspace-apps/README.md` (remotes, resolution order, own-client migration + reconnect per rclone.org/drive and the 2026-07-06 forum announcement, legacy fallback note)

## 2. Tests

- [x] 2.1 Add `shared/mcp/google-workspace-apps/test/server.test.js`: resolution precedence (param > env > config json > single > ambiguous error), unknown remote rejected listing names, missing config error, `buildRcloneArgs` single-argv safety for metacharacter paths and `copyto` semantics, child env passes through untouched with no injected credentials and argv clean
- [x] 2.2 Run the folder tests plus linear/slack/CLI tests; all green

## 3. Canonical registration (6 -> 7)

- [x] 3.1 `shared/bootstrap/cli/lib/mcp.js`: add `google-apps-multi-workspace`; update count comments; `shared/bootstrap/cli/test/cli.test.js`: exact-set test + title
- [x] 3.2 `shared/bootstrap/references/toolkits-initial-setup/adapters/setup-opencode.md`: table row + count prose
- [x] 3.3 Installers: `apps/web/public/install-opencode.sh`, `install-cursor.sh`, `install-cursor.ps1` (MCP_SERVERS folder + registration key + count text)
- [x] 3.4 Publish: `shared/bootstrap/scripts/publish-better-toolkits-update.sh` (server entry + count), publish adapter docs, regenerate tarballs (`--only mcp`) so `google-workspace-apps.tar.gz` exists again
- [x] 3.5 Repo `opencode.json`: register `google-apps-multi-workspace` (folder stays `google-workspace-apps`)
- [x] 3.6 `toolkits/make-no-mistakes-toolkit/commands/gdrive-mcp.md`: server name + `remote` parameter docs

## 4. Verification and dogfood

- [x] 4.1 Syntax/shell checks: `bash -n` + `shellcheck` on edited installers and publish script; JSON parse for `opencode.json`
- [x] 4.2 Sync the global install dest (`~/.local/share/better-toolkits/mcp/google-workspace-apps/`) from the folder + `npm ci`; remove the stale `.ts` there; register the server in live OpenCode/Cursor/Claude configs (Cursor: replace its old `google-workspace-apps` entry; backups first)
- [x] 4.3 Dogfood against the real `gdrive` remote: `list` read-only, upload->download roundtrip of a temp file via the new server code paths, cleanup of the remote temp file; report only names/statuses, never credential values
- [x] 4.4 Marketplace version bump (bootstrap) via `marketplace_versioning.py`; commit in logic groups; push stacked branch and open draft PR with base `docs/docusaurus-site-standards`
