# Tasks

## 1. Pool canonical local registrations

- [x] 1.1 Add `pool: true` to every `type: "local"` entry in `canonicalServers()` (bootstrap cli)
- [x] 1.2 Add `"pool": true` to the seven local entries in `apps/web/public/install-opencode.sh`

## 2. Status gate

- [x] 2.1 Add `shared/scripts/check-mcp-status.sh` (skip cleanly without opencode; fail on `Error` lines; warn only on `needs authentication`)
- [x] 2.2 Wire `mcp-status-check-push` pre-push hook in `.pre-commit-config.yaml`; install pre-push hooks locally when supported

## 3. SSOT docs

- [x] 3.1 better.md: dead-server rule next to the credential map (spawn-per-directory, lazy reconnect, pool semantics, run the check after MCP/config changes)
- [x] 3.2 AGENTS.md: MCP status gate row in the runtime hooks table; re-sync better profile cascade and verify `--check`

## 4. Verify and publish

- [x] 4.1 Bootstrap CLI tests pass; check script exits 0 on this machine (all connected) and 1 on a doctored failing list (unit-style probe with a fake `opencode` on PATH)
- [x] 4.2 Dogfood: hand-apply `pool: true` to the global config, `opencode reload`, `opencode mcp list` shows all connected
- [ ] 4.3 Commit in logic groups (CvC, STE gate), push `feat/mcp-pool-healthcheck`, open stacked draft PR with base `feat/ads-credentials`; HITL merge in stack order, then remove this worktree
