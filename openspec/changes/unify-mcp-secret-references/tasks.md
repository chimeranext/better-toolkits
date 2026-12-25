# Tasks

## 1. OpenSpec delta

- [ ] 1.1 Proposal and design here; living spec files listed in
  the proposal are edited directly during implementation (no
  delta specs, no archive).

## 2. Notion, Linear, Slack resolvers

- [ ] 2.1 Add reference resolution (process env, then
  `~/.agents/secrets.env` file) and literal rejection to
  notion, linear, and slack servers.
- [ ] 2.2 Migrate their tests to env-name fixtures; add
  secrets-file and literal-rejection tests.

## 3. PostHog and Ads resolvers

- [ ] 3.1 PostHog key becomes a reference; host and project id
  stay literal configuration.
- [ ] 3.2 Ads TOML fields become references in
  `resolveCredentials` and `allSecretValues` redaction.
- [ ] 3.3 Migrate PostHog and Ads tests to references.

## 4. Docs and SSOT

- [ ] 4.1 Better agent profile credential table describes
  env-var references; values live in `~/.agents/secrets.env`.
- [ ] 4.2 Server header comments state the reference rule.

## 5. Machine migration and verification

- [ ] 5.1 Move this machine's Notion token from its TOML into
  `~/.agents/secrets.env` without printing it; rewrite the TOML
  to the env var name; prove MCP resolution reads the file.
- [ ] 5.2 Marketplace version check and server test suites pass.

## 6. Ship

- [ ] 6.1 Commit in logic groups (CvC, STE gate), push
  `refactor/298-mcp-secret-references`, open draft PR to `dev`;
  HITL merge, then remove this worktree.
- [ ] 6.2 Living specs under `openspec/specs/` are updated in
  this PR itself. No sync-engine run and no archive step after
  ship.
