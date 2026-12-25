# Tasks

Change slug: `unify-agent-secret-store`. No GitHub issue linked.

## 1. Canonical secret env path

- [x] 1.1 Set `ENV_FILE_NAME = "secrets.env"` and `userEnvFile(home)` to `<home>/.agents/secrets.env` in `shared/bootstrap/cli/lib/mcp.js`; update comments.
- [x] 1.2 Fix `shellEnvStatus` to detect the full env path or exact source line; add the `mcp-secrets.env` false-positive test in `cli.test.js`.
- [x] 1.3 Point `setup-opencode-mcp-slack.sh` at `$HOME/.agents/secrets.env` and detect the full path in rc files; update audit messages.

## 2. Heimdall fall-through

- [x] 2.1 Update `resolveNvidiaKey` in `shared/heimdall/src/cli/review.ts` to continue when the user file passes the owner guardrail but has no NVIDIA key.
- [x] 2.2 Keep permission abort, non-ignored repo abort, and final missing-key message.
- [x] 2.3 Add key-chain tests for user file without NVIDIA + env key and user file without NVIDIA + repo key.

## 3. Loader and references

- [x] 3.1 Add `shared/scripts/llm-providers.py` with `show`, `env`, `run -- <cmd...>`, `selftest`, fail-closed checks, and ranking table validation.
- [x] 3.2 Add `shared/bootstrap/references/agent-secret-store/protocol.md` and `llm-providers.example.toml`.
- [x] 3.3 Update secret path mentions in `opencode-mcp-config/protocol.md` and `toolkits-initial-setup/adapters/setup-opencode.md`.

## 4. OpenSpec and verification

- [x] 4.1 Add OpenSpec change files and capability spec.
- [x] 4.2 Run CLI tests, Heimdall tests, loader selftest, OpenSpec validate, prose gate, and SSS shim check; record evidence.
- [x] 4.3 Remove the subordinate contract file before the final commit.

## 5. Same-PR hotfixes (owner request, 2026-12-15)

- [x] 5.1 Fix `shared/scripts/llm-providers.py` for the CI Python gate (`flake8` E203 removed via `removeprefix`, `black` applied; `mypy` clean).
- [x] 5.2 Extend `shared/references/conventions/language/python.md` with the lint/type baseline (blocking flake8 + mypy, advisory black + ruff, E203 policy, no local hook yet).
- [x] 5.3 Add a "Model selection" section to `subagents-opencode`, `subagents-claude`, `subagents-cursor`, and `parallel-subagents` protocols, and replace the stale `--dangerously-skip-permissions` boot example with `--standalone --auto --prompt`.
