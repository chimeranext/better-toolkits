# shared/hooks/git

Canonical git guards for Cursor / Claude `beforeShell` adapters.

| File | Role |
| --- | --- |
| `pre-push.sh` | HITL gate for push/merge to `main` + no-squash (`--squash` blocked) |

## Cursor plugin packaging (required)

Adapters under `toolkits/*/hooks/{no-squash,stderr}/adapters/` invoke:

```text
$PLUGIN_HOOKS_DIR/git/pre-push.sh
```

where `$PLUGIN_HOOKS_DIR` is that toolkit’s `hooks/` directory **inside the installed
Cursor plugin package**. They do **not** resolve `shared/hooks/git/` at runtime.

Therefore every toolkit that ships those adapters MUST vendor a copy:

```text
toolkits/<name>/hooks/git/pre-push.sh  ← copy of shared/hooks/git/pre-push.sh
```

Edit **only** `shared/hooks/git/pre-push.sh`, then re-vendor into `toolkits/*/hooks/git/`
in the same PR. Missing copies cause Cursor agents to fail every `git push` with
“No such file or directory” (seen after #163 / #187 when shared landed but packages
did not).

## Git-native workflow hooks (`githooks/`)

Versioned git hooks that enforce the GGT workflow inside a clone. They are
activated per clone (they do not replace the pre-commit framework):

```bash
git config core.hooksPath shared/hooks/git/githooks
```

Unlike the Cursor adapter `pre-push.sh` above, these run as real git hooks:

| File | Role |
| --- | --- |
| `guard-merged-branch.sh` | Central guard: refuses the main working tree, protected branches (`main`/`dev`), already-merged branches (patch-equivalence via `git cherry` vs `origin/dev`), and unshared real `node_modules` dirs |
| `pre-commit` / `pre-push` | Invoke the guard; `pre-push` also refuses a dirty tree |
| `post-merge` / `post-checkout` | Remind to delete merged branches (local + remote, except `main`/`dev`) and to symlink `node_modules` in linked worktrees |

Tests: `bash shared/hooks/git/githooks/tests/test-guard-merged-branch.sh`
(sandbox repos; covers main-tree, protected-branch, patch-equivalence, and
fresh-branch cases).
