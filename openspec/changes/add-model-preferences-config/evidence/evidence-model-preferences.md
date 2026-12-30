# Evidence — add-model-preferences-config

Date: 2026-12-15
Worktree: `.agents/worktrees/model-prefs` · Branch: `feat/model-preferences-config`

## What this change adds

- `config.toml` at the repository root: ordered owner ranking plus provider
  metadata with credential variable names only.
- This OpenSpec change (proposal, design, delta spec, tasks).

## Verification commands and results

| Command | Result |
|---|---|
| `python3 -c "import tomllib; tomllib.load(open('config.toml','rb'))"` | exit 0 (valid TOML) |
| ranking assertion (5 entries, owner order) | PASS |
| secret-shape scan (no long token-like strings) | PASS |
| `openspec validate add-model-preferences-config` | see tasks.md / run log |

## Honest limits

- The file is inert data: no loader or harness integration ships here.
- Model ids are upstream strings; a consumer validates them at use time.
- The personal store at `~/.agents/llm-providers.toml` overrides this default;
  its loader belongs to the `unify-agent-secret-store` change.
