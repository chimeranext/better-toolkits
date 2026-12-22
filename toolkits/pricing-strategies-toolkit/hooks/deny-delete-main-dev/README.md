# deny-delete-main-dev hooks

**Always on. No opt-out** — this is a security guardrail, not a style gate.

Blocks agent shell commands that would **delete or force-rewrite `main`/`dev`**,
and **merges of a PR whose head is `main`/`dev`** (with
`delete_branch_on_merge=true` the merge deletes its own head).

Shared detector: [`detect.py`](detect.py). Server-side counterpart:
[`shared/bootstrap/scripts/protect-long-lived-branches.sh`](../../bootstrap/scripts/protect-long-lived-branches.sh).

## Why

On 2026-12-22 GitHub deleted `origin/main` of `VainillaCode/vainilla-engine`
when PR #42 (head `main`) was merged: `delete_branch_on_merge=true` deleted the
PR head. The bootstrap of this repo sets that same setting on every consumer,
so the guard must ship with it.

The hook is early prevention. The real guarantee is the server-side ruleset
(`Never delete main or dev`, `bypass_actors: []`), which applies even outside
the harness.

## What is denied

- `git push --delete|-d <remote> main|dev`
- `git push <remote> :main|:dev|:refs/heads/main|:refs/heads/dev`
- `git push <remote> +main|+dev`, `git push --force <remote> main|dev`
- `git push --mirror|--all|--prune <remote>`
- `gh api .../git/refs/heads/(main|dev)` with a DELETE method
- `gh pr merge N` when PR `N` has head `main`/`dev` **or the head cannot be read**

Everything the parser cannot decide is denied (fail-closed). Ref matching is
exact: `git push --delete origin feature-main-cleanup` stays allowed.

## Harness matrix

| Harness | Adapter | Install |
|---------|---------|---------|
| **Cursor** | `adapters/cursor-before-shell.sh` | **Monorepo:** [`.cursor/hooks.json`](../../../.cursor/hooks.json) (`failClosed: true`). **Consumers:** register `beforeShellExecution` in project or user `hooks.json` |
| **Claude Code** | `adapters/claude-pre-bash.sh` | `.claude/settings.json` → `PreToolUse` (matcher `Bash`) |
| **OpenCode** | follow-up: merge into the stderr-family `opencode-plugin.ts` | Server-side ruleset already covers it |

## CLI check

```bash
python3 shared/hooks/deny-delete-main-dev/detect.py --command 'git push origin --delete main'   # exit 2
python3 shared/hooks/deny-delete-main-dev/detect.py --command 'git push --delete origin feature-main-cleanup'  # exit 0
```

## Tests

```bash
bash shared/hooks/deny-delete-main-dev/tests/test-detect.sh
```

Canonical tree: `shared/hooks/deny-delete-main-dev`. Toolkit copies under
`toolkits/*/hooks/deny-delete-main-dev` are vendored with
`bash shared/bootstrap/scripts/sync-hooks-from-shared.sh`.
