# Design

## D1: Canonical secret path

- Canonical path: `~/.agents/secrets.env` (`ENV_FILE_NAME = "secrets.env"`,
  `userEnvFile(home) = <home>/.agents/secrets.env`).
- The bootstrap CLI, audit, `setup-opencode-mcp-slack.sh`, and the OpenCode
  references use this path.
- Rc detection checks the full env path (and the exact source line) instead of
  the basename. `mcp-secrets.env` no longer produces a false positive.

## D2: Heimdall key fall-through

- `~/.agents/.heimdall.env` remains first in precedence.
- A valid owner-only user file without an NVIDIA key falls through to the repo
  file and then to the environment key.
- Permission failures on the user file and non-ignored repo files still abort.
- The final error keeps `failMissingNvidiaKey` guidance.

## D3: Loader schema and validation

- File: `~/.agents/llm-providers.toml`; override with `LLM_PROVIDERS_FILE`.
- `[secrets].env_path` is required and fail-closed. The path expands `~`, must
  exist, match the current user owner, and have exact mode `0600`.
- `[models.providers.<alias>]` declares `base_url` and `api_key_env` (env name
  only). A literal `api_key` is rejected. A provider that declares a credential
  must include `api_key_env`.
- `[[models.ranking]]` is an array of tables with explicit `provider` and
  `model` fields. `provider` must match a declared provider alias; `model` must
  be non-empty. The same model served by two providers is two entries. String
  entries are rejected.
- Metrics are optional. OpenRouter publishes measured `throughput_last_30m` per
  endpoint; NIM, OpenCode, and Numes publish no throughput. Other metrics need
  own measurement with `measured_at = "YYYY-MM-DD"`; the example contains no
  invented values.
- Subcommands: `show` (non-secret view), `env` (base_url exports only),
  `run -- <cmd...>` (loads secrets and non-secrets into the child env, never
  prints values), `selftest` (temporary fixtures; exit 0 only when all pass).

## D4: Precedence and fail-closed

Documented precedence: explicit input → environment → user
`~/.agents/llm-providers.toml` → repo `config.toml`. The loader fails closed on
missing config, missing `env_path`, missing secret file, wrong owner, wrong
mode, undeclared ranking provider, empty model, or literal `api_key`.

## D5: Docs and host migration

- Protocol: `shared/bootstrap/references/agent-secret-store/protocol.md`.
- Example: `shared/bootstrap/references/agent-secret-store/llm-providers.example.toml`.
- Host migration steps are documented only. This branch changes repo files and
  tests only.

## Paths and multi-harness impact

- Touched paths:
  - `shared/bootstrap/cli/lib/mcp.js`
  - `shared/bootstrap/cli/lib/audit.js`
  - `shared/bootstrap/cli/test/cli.test.js`
  - `shared/bootstrap/scripts/setup-opencode-mcp-slack.sh`
  - `shared/bootstrap/references/opencode-mcp-config/protocol.md`
  - `shared/bootstrap/references/toolkits-initial-setup/adapters/setup-opencode.md`
    (secret path mention only)
  - `shared/bootstrap/references/agent-secret-store/protocol.md` (new)
  - `shared/bootstrap/references/agent-secret-store/llm-providers.example.toml` (new)
  - `shared/scripts/llm-providers.py` (new)
  - `shared/heimdall/src/cli/review.ts` (`resolveNvidiaKey` only)
  - `shared/heimdall/test/key-chain.test.ts`
  - `openspec/changes/unify-agent-secret-store/**`
- Shared hooks: none changed.
- Multi-harness adapters: Claude Code and Cursor read the same shell-exported
  store; OpenCode keeps `{env:}` references and sources
  `~/.agents/secrets.env`. No adapter table change.
