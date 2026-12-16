# Proposal

- **Change ID:** `unify-agent-secret-store`
- **Domain:** `area:meta`

## Why

Agent secrets live in several host paths (`~/.config/opencode/mcp-secrets.env`,
   `~/.agents/.heimdall.env`, shell exports), and provider/model settings are
   mixed with secrets. A single secret store plus one non-secret provider
   registry removes drift across Claude Code, Cursor, and OpenCode.

Two concrete bugs made this worse: the rc-file detector matched the
`mcp-secrets.env` basename inside `secrets.env`, and Heimdall aborted when the
user key file existed without an NVIDIA key even if the repo file or the
environment had one.

## What Changes

- Canonical secret env path becomes `~/.agents/secrets.env` in the bootstrap
  CLI, audit messages, shell setup script, and docs.
- `shellEnvStatus` detects the full env path, so a line that sources
  `mcp-secrets.env` does not count as sourcing `secrets.env`.
- Heimdall `resolveNvidiaKey` falls through from `~/.agents/.heimdall.env` when
  the file has no NVIDIA key, while it keeps the permission and gitignore
  aborts and the final missing-key message.
- New dependency-free loader `shared/scripts/llm-providers.py` reads
  `~/.agents/llm-providers.toml` (`LLM_PROVIDERS_FILE` override), validates
  `[secrets].env_path` fail-closed (exists, same owner, mode 0600), validates
  providers and `[[models.ranking]]` entries (`provider`, `model`), and exposes
  `show`, `env`, `run -- <cmd...>`, and `selftest`.
- New protocol and example for the secret store and provider registry.
- New OpenSpec change and evidence.

## Capabilities

### New Capabilities

- `agent-secret-store`: one multi-harness secret env file and one non-secret
  LLM provider registry with a fail-closed loader.

### Modified Capabilities

- None. Bootstrap CLI behavior, audit messages, and Heimdall key resolution
  change inside existing paths.

## Non-goals

- Do not touch host files (`~/.bashrc`, `~/.agents/*`, `~/.config/opencode/*`);
  the host migration runs manually by the owner.
- Do not edit `shared/bootstrap/references/toolkits-initial-setup/protocol.md`,
  adapter tables, `shared/heimdall/src/lib/github-app.ts`, other toolkits, or
  the root marketplace manifest.
- Do not add external Python dependencies or secret values to the repo.

## Success Criteria

- `node --test shared/bootstrap/cli/test/cli.test.js` passes, including the
  `mcp-secrets.env` false-positive regression test.
- `bun test` in `shared/heimdall` passes, including the no-NVIDIA user file
  fall-through test.
- `python3 shared/scripts/llm-providers.py selftest` exits 0 with valid,
  missing `env_path`, bad mode, and unknown ranking provider fixtures.
- `openspec validate unify-agent-secret-store` passes.
- `python3 .github/scripts/check-sss-shims.py` passes.
