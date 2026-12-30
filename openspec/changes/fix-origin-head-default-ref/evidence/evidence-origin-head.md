# Evidence — fix-origin-head-default-ref

Date: 2026-12-17
Worktree: `.agents/worktrees/origin-head` · Branch: `fix/origin-head-default-ref`

## Observed anomaly

- `gh repo view --json defaultBranchRef` → `dev` (GitHub default).
- `git symbolic-ref refs/remotes/origin/HEAD` → `refs/remotes/origin/main` (local, stale).
- Cursor opened PRs against `main` while the repo default was `dev`.

## Commands and results

| Command | Result |
|---|---|
| `openspec validate fix-origin-head-default-ref` | `Change ... is valid` |
| `bash -n` on both scripts | syntax OK |
| `audit-repo-gitflow.sh --repo chimeranext/better-toolkits` in the aligned clone | `PASS  local origin/HEAD -> origin/dev` |
| same audit against a synthetic clone with `origin/HEAD` forced to `origin/main` | `FAIL  local origin/HEAD -> origin/dev — got 'origin/main' ...; run: git remote set-head origin -a` |

## Honest limits

- The audit only checks the ref when the current clone's `origin` matches
  `--repo`; otherwise it prints INFO.
- `provision-dev-branch.sh` was not executed end to end against GitHub (it
  patches repo settings); its new step is a `remote set-head` after the patch.
- No marketplace bump: bootstrap `scripts/` and `shared/references/` are outside
  every plugin release prefix.
