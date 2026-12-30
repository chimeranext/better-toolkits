# Tasks

## 1. TOML resolution in the central resolver

- [x] 1.1 Add `adsCredentialsFile()` (`ADS_CREDENTIALS_FILE` override, default `~/.config/ads/credentials.toml`) and flat loader `loadAdsCredentials()`
- [x] 1.2 Extend `CredentialRequest` with `workspace`; merge layers json < toml default < env < toml explicit < per-call; unknown alias error (lists names, carries missing/source); add `"toml"` to `CredentialSource`
- [x] 1.3 Include TOML token values in `allSecretValues()` for redaction

## 2. Router and schemas

- [x] 2.1 Add `WORKSPACE_FIELD` beside `credentials` in every network operation input
- [x] 2.2 Thread `args.workspace` through `requiredCreds()`; surface unknown-workspace errors verbatim as `not_configured`
- [x] 2.3 Bump package and server versions to `0.2.0`

## 3. Tests and SSOT docs

- [x] 3.1 Add `test/credentials.test.mjs`: explicit wins over env, per-call wins over explicit, env over TOML default, TOML default fallback, unknown alias without values, Google pair completeness, redaction collection
- [x] 3.2 Run Ads tests (tsx/node test runner as configured) and server start check
- [ ] 3.3 SSOT: Ads row into the credential tables (better.md + AGENTS.md), delete the per-call exception sentence, sync better profile cascade

## 4. Publish

- [ ] 4.1 Commit in logic groups (CvC, STE gate), push `feat/ads-credentials`, open stacked draft PR with base `feat/posthog-stitch-credentials`; HITL merge in stack order, then remove this worktree
