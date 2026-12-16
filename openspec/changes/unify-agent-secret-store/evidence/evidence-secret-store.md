# Evidence — unify-agent-secret-store

Branch: `feat/agent-secret-store` (base `origin/dev` @ `39e7cbc8`).
No host files were modified. No push was performed.

## Files changed

- `shared/bootstrap/cli/lib/mcp.js`
- `shared/bootstrap/cli/lib/audit.js`
- `shared/bootstrap/cli/test/cli.test.js`
- `shared/bootstrap/scripts/setup-opencode-mcp-slack.sh`
- `shared/bootstrap/references/opencode-mcp-config/protocol.md`
- `shared/bootstrap/references/toolkits-initial-setup/adapters/setup-opencode.md`
- `shared/bootstrap/references/agent-secret-store/protocol.md` (new)
- `shared/bootstrap/references/agent-secret-store/llm-providers.example.toml` (new)
- `shared/scripts/llm-providers.py` (new)
- `shared/heimdall/src/cli/review.ts` (`resolveNvidiaKey` only)
- `shared/heimdall/test/key-chain.test.ts`
- `openspec/changes/unify-agent-secret-store/**` (including this evidence file)

## Commits

- `b6fc1695` `feat(bootstrap): store agent secrets in ~/.agents/secrets.env`
- `19aa835b` `feat(scripts): add llm providers registry loader`
- `e9c66928` `fix(heimdall): fall through when the user key file lacks NVIDIA key`
- Final commit: `docs(openspec): add unify-agent-secret-store change and evidence`

## Verification commands and results

### CLI tests

Command (worktree root):

```sh
node --test shared/bootstrap/cli/test/cli.test.js
```

Result: exit 0. 43 tests, 10 suites, 43 pass, 0 fail. Includes the new
`rc line sourcing mcp-secrets.env does NOT count as sourcing secrets.env` test.

### Heimdall tests

Command (`shared/heimdall`):

```sh
bun test
```

Result: exit 0. `bun test v1.3.10 (30e609e0)`. 80 pass, 0 fail, 235 expect()
calls across 9 files. Includes the new tests for user file without NVIDIA key
falling through to env key and repo key.

### Loader selftest

Command (worktree root):

```sh
python3 shared/scripts/llm-providers.py selftest
```

Result: exit 0.

```text
selftest: valid config: PASS (providers + ranking loaded)
selftest: missing env_path: PASS (fail-closed error)
selftest: bad permissions: PASS (mode 0600 enforced)
selftest: unknown ranking provider: PASS (fail-closed error)
selftest: 4/4 passed
```

### OpenSpec validation

Command (worktree root):

```sh
openspec validate unify-agent-secret-store
```

Result: exit 0.

```text
Change 'unify-agent-secret-store' is valid
```

### Prose gate on each commit message

Commands (worktree root):

```sh
python3 shared/references/asd-ste100/scripts/prose_gate.py commit-msg /tmp/opencode/msg-1.txt
python3 shared/references/asd-ste100/scripts/prose_gate.py commit-msg /tmp/opencode/msg-2.txt
python3 shared/references/asd-ste100/scripts/prose_gate.py commit-msg /tmp/opencode/msg-3.txt
python3 shared/references/asd-ste100/scripts/prose_gate.py commit-msg /tmp/opencode/msg-4.txt
```

Result: each command exited 0.

### SSS shims check

Command (worktree root):

```sh
python3 .github/scripts/check-sss-shims.py
```

Result: exit 0.

```text
sss-shims: 562 skills, 0 new violation(s), 0 baselined, 0 stale baseline entr(ies) fixable
sss-shims: OK (shrink-only baseline holds)
```

No hook failed, so no `SKIP=<hook-id>` was used.

### Extra check (skills catalog hook)

```sh
python3 .github/scripts/check-skills-catalog.py
```

Result: exit 0 (`skills catalog OK (25 units)`). No skills were added.

### Example TOML parse check

`shared/bootstrap/references/agent-secret-store/llm-providers.example.toml`
parses with Python `tomllib`: 5 ranking table entries, providers
`openrouter`, `nim`, `opencode`, `numes`, `env_path = "~/.agents/secrets.env"`.
No secret values and no invented throughput values are present.

## Honest pending items

- Host migration (`~/.agents/secrets.env`, `~/.agents/llm-providers.toml`,
  `~/.bashrc` / `~/.zshrc`, old `mcp-secrets.env` removal) was NOT executed.
  The contract assigns it to the controller after review. Steps are documented
  in `shared/bootstrap/references/agent-secret-store/protocol.md`.
- Root marketplace version was not modified (out of scope).
- No push was run.

## Same-PR hotfixes (controller, 2026-12-15)

Owner ruling: the code-conventions gap and the model-selection docs belong in this PR, not a new change.

| Command | Result |
|---|---|
| `flake8 shared/scripts/llm-providers.py` (before) | FAIL E203 at the `export ` slice |
| `black shared/scripts/llm-providers.py` | reformatted |
| `flake8 …` (after) | exit 0 |
| `uvx mypy …` | Success: no issues found |
| `python3 … selftest` | 4/4 passed |

Files added by the hotfix: the lint baseline in `language/python.md`, the "Model selection" section in four subagent protocols, and the corrected OpenCode boot example (`--standalone --auto --prompt`).
