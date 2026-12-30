# Proposal

- **Change ID:** `extend-secret-store-local-app-config`
- **Domain:** `area:meta`

## Why

The agent secret store (`unify-agent-secret-store`) splits **non-secret**
LLM provider config (`~/.agents/llm-providers.toml`) from **secrets-only**
dotenv (`[secrets].env_path`, mode `0600`). Application repos still mix
ports, public endpoints, bucket names, and JWT/DB passwords in one
`.env`, which drifts across worktrees and hardcodes ports in scripts.

Consumer repos (e.g. application stacks) will remediate by committing a local-stack
TOML and keeping only credentials in a secrets file. Better-toolkits needs
the same contract documented once, with an example loader shape, so consumers
do not invent parallel stores.

## What Changes

- Extend `shared/bootstrap/references/agent-secret-store/protocol.md` with a
  **project / local app config** profile: committable TOML, secrets-only env,
  precedence, fail-closed, and loader subcommands (`show` / `env` / `run --`).
- Add `local-stack.example.toml` (product-agnostic project-level ports,
  URLs, object store, postgres/redis, `*_env`; no secret values).
- OpenSpec delta under `agent-secret-store` for the generalized pattern.
- Evidence and validation tasks; no new Python loader in this repo (reference
  remains `shared/scripts/llm-providers.py`; consumers wire Make/scripts).

## Capabilities

### New Capabilities

- None (documentation extends an existing capability).

### Modified Capabilities

- `agent-secret-store`: same `[secrets].env_path` contract applies to
  repo-local non-secret TOML; projects SHOULD mirror the loader interface.

## Non-goals

- Do not implement `vainilla-engine` loaders or compose changes here.
- Do not add secret values, sample passwords, or real API keys to any file.
- Do not replace `llm-providers.toml`; agent-global LLM config stays as-is.
- Do not add external dependencies for a shared project loader in this change.

## Success Criteria

- Protocol section describes precedence, fail-closed rules, and env-name
  fields (`*_env`) for credentials.
- Example TOML parses with Python `tomllib` and contains zero credential
  literals.
- `openspec validate extend-secret-store-local-app-config` passes.