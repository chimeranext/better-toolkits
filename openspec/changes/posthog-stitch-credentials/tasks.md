# Tasks

## 1. PostHog resolution

- [x] 1.1 Add `credentialsFile()` (`POSTHOG_CREDENTIALS_FILE`, default `~/.config/posthog/credentials.toml`) and flat loader
- [x] 1.2 Add `resolvePosthogConfig(workspace)` returning `{key, host, projectId}` (explicit alias -> env -> TOML default); keep `host()`/`requireKey()`/`projectId()` delegating with compatible signatures
- [x] 1.3 Thread `workspace` through `posthogApi()` and `runQuery()`; add optional `workspace` param to the three tools; bump versions to `0.2.0`

## 2. Stitch resolution

- [x] 2.1 Add `credentialsFile()` (`STITCH_CREDENTIALS_FILE`, default `~/.config/stitch/credentials.toml`) and flat loader
- [x] 2.2 Add `resolveStitchConfig(workspace)` returning `{gcpProject, projectId?}` (explicit alias pair -> env -> TOML default pair); `callStitch()` uses it for the quota header; token minting unchanged
- [x] 2.3 Add optional `workspace` param to `get_screen`; explicit `projectId` still wins; bump versions to `0.2.0`

## 3. SSOT docs

- [x] 3.1 better.md: move PostHog/Stitch into the credential table, delete the env-only sentence (Ads per-call note stays)
- [x] 3.2 AGENTS.md mirror: add both TOML paths; re-sync better profile cascade and verify `--check`

## 4. Tests and publish

- [x] 4.1 Resolution tests mirroring Linear for both servers (explicit wins, env fallback, TOML default, unknown lists names without values, missing-all error) plus mocked-fetch header/URL proof per workspace
- [x] 4.2 Run both folder test suites and server start checks
- [ ] 4.3 Commit in logic groups (CvC, STE gate), push `feat/posthog-stitch-credentials`, open stacked draft PR with base `feat/notion-multi-workspace`; HITL merge after #224, then remove this worktree
