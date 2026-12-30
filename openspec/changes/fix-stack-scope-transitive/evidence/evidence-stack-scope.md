# Evidence — fix-stack-scope-transitive

Branch: `fix/stack-scope-transitive` (worktree `.agents/worktrees/stack-scope`).
Model: `numes/deepseek/deepseek-v4.1-flash:free`.

## 1. Before — #248 from the `feat/cadop-remaining-skills` worktree

Command (run from `.agents/worktrees/cadop-remaining`, old script):

```bash
toolkits/make-no-mistakes-toolkit/scripts/check-pr-stack-scope.sh \
  --repo chimeranext/better-toolkits --pr 248 --base dev
```

Before:

```text
OK: declared stack (this PR base is feat/cadop-tool-op; bottom PR #246 https://github.com/chimeranext/better-toolkits/pull/246)
BLOCKED: PR head 'feat/cadop-remaining-skills' contains commits of PR #233 (feat/content-creator-toolkit, https://github.com/chimeranext/better-toolkits/pull/233).
  Both target trunk or are undeclared. Fix (choose one):
  - declare stack: gh pr edit 248 --base feat/content-creator-toolkit  (make #233 the bottom)
  - or merge/close #233 first, then rebase feat/cadop-remaining-skills onto dev to drop duplicated commits
  - or close #233 as superseded (only with explicit human confirmation)
stack-scope check: FAIL (1 violation(s))
EXIT=1
```

After (same PR/head, fixed script):

```bash
toolkits/make-no-mistakes-toolkit/scripts/check-pr-stack-scope.sh \
  --repo chimeranext/better-toolkits --pr 248 \
  --head feat/cadop-remaining-skills --base dev
```

```text
OK: declared stack (this PR base is feat/cadop-tool-op; bottom PR #246 https://github.com/chimeranext/better-toolkits/pull/246)
OK: declared stack (PR #233 feat/content-creator-toolkit is a declared ancestor in the stack chain: https://github.com/chimeranext/better-toolkits/pull/233)
stack-scope check: PASS (no accidental superset/undeclared stack)
EXIT=0
```

## 2. Before/after — #246 (`feat/cadop-tool-op`)

Before (old script, exit 0):

```text
OK: declared stack (PR #248 stacks on this branch: https://github.com/chimeranext/better-toolkits/pull/248)
OK: declared stack (this PR base is feat/content-creator-toolkit; bottom PR #233 https://github.com/chimeranext/better-toolkits/pull/233)
stack-scope check: PASS (no accidental superset/undeclared stack)
EXIT=0
```

After (fixed script, exit 0):

```text
OK: declared stack (PR #248 stacks on this branch: https://github.com/chimeranext/better-toolkits/pull/248)
OK: declared stack (this PR base is feat/content-creator-toolkit; bottom PR #233 https://github.com/chimeranext/better-toolkits/pull/233)
stack-scope check: PASS (no accidental superset/undeclared stack)
EXIT=0
```

Command:

```bash
toolkits/make-no-mistakes-toolkit/scripts/check-pr-stack-scope.sh \
  --repo chimeranext/better-toolkits --pr 246 \
  --head feat/cadop-tool-op --base dev
```

## 3. Before/after — #233 (`feat/content-creator-toolkit`)

Before (old script, exit 0 but spurious WARN for #248):

```text
WARN: PR head 'feat/content-creator-toolkit' is contained in PR #248 (feat/cadop-remaining-skills, https://github.com/chimeranext/better-toolkits/pull/248).
  Check: make this PR the bottom, or retarget #248 to base feat/content-creator-toolkit (declared stack), or close the duplicate.
OK: declared stack (PR #246 stacks on this branch: https://github.com/chimeranext/better-toolkits/pull/246)
stack-scope check: PASS (no accidental superset/undeclared stack)
EXIT=0
```

After (fixed script, exit 0, #248 resolved as declared descendant):

```text
OK: declared stack (PR #248 feat/cadop-remaining-skills is a declared descendant in the stack chain: https://github.com/chimeranext/better-toolkits/pull/248)
OK: declared stack (PR #246 stacks on this branch: https://github.com/chimeranext/better-toolkits/pull/246)
stack-scope check: PASS (no accidental superset/undeclared stack)
EXIT=0
```

Command:

```bash
toolkits/make-no-mistakes-toolkit/scripts/check-pr-stack-scope.sh \
  --repo chimeranext/better-toolkits --pr 233 \
  --head feat/content-creator-toolkit --base dev
```

## 4. Before/after — independent PR #229

Command:

```bash
toolkits/make-no-mistakes-toolkit/scripts/check-pr-stack-scope.sh \
  --repo chimeranext/better-toolkits --pr 229 \
  --head feat/software-frameworks-toolkit --base dev
```

Before:

```text
stack-scope check: PASS (no accidental superset/undeclared stack)
EXIT=0
```

After:

```text
stack-scope check: PASS (no accidental superset/undeclared stack)
EXIT=0
```

## 5. Before/after — main checkout on `dev` (trunk defect)

Command (run from `/home/kvttvrsis/Documentos/GitHub/chimeranext/better-toolkits`,
checked-out branch `dev`):

```bash
toolkits/make-no-mistakes-toolkit/scripts/check-pr-stack-scope.sh \
  --repo chimeranext/better-toolkits --pr 248 --base dev
```

Before (old script, reported declared stack for every PR based on `dev`):

```text
OK: declared stack (PR #251 stacks on this branch: https://github.com/chimeranext/better-toolkits/pull/251)
OK: declared stack (PR #247 stacks on this branch: https://github.com/chimeranext/better-toolkits/pull/247)
OK: declared stack (this PR base is feat/cadop-tool-op; bottom PR #246 https://github.com/chimeranext/better-toolkits/pull/246)
... (every open PR reported as declared stack) ...
stack-scope check: PASS (no accidental superset/undeclared stack)
EXIT=0
```

After (fixed script invoked by absolute path from the main checkout):

```text
not applicable (checked-out branch is the base branch)
EXIT=0
```

## 6. Synthetic accidental superset outside the declared chain (fail-closed)

Temporary fixture outside the repo: `/tmp/opencode/stack-scope-fixture`.

Setup:

- Bare origin repo plus work clone with branch `dev` (base commit).
- Branch `feat/a` off `dev` with commit A.
- Branch `feat/accidental` off `feat/a` with commit B (contains A).
- `gh` shim in `/tmp/opencode/stack-scope-fixture/bin/gh` reports two open PRs:
  #101 `feat/a` → `dev` and #102 `feat/accidental` → `dev`.
- Both PRs target `dev`, so they are not in a declared stack chain.

Command:

```bash
PATH=/tmp/opencode/stack-scope-fixture/bin:$PATH \
  .../check-pr-stack-scope.sh --repo fake/repo \
  --head feat/accidental --pr 102 --base dev
```

Result (exit 1, fail-closed preserved):

```text
BLOCKED: PR head 'feat/accidental' contains commits of PR #101 (feat/a, https://example.test/pull/101).
  Both target trunk or are undeclared. Fix (choose one):
  - declare stack: gh pr edit 102 --base feat/a  (make #101 the bottom)
  - or merge/close #101 first, then rebase feat/accidental onto dev to drop duplicated commits
  - or close #101 as superseded (only with explicit human confirmation)
stack-scope check: FAIL (1 violation(s))
EXIT=1
```

## 7. Validation and tooling checks

- `bash -n toolkits/make-no-mistakes-toolkit/scripts/check-pr-stack-scope.sh` → `SYNTAX_OK`.
- `openspec validate fix-stack-scope-transitive` → passes.
- Unknown argument still prints usage and exits 2.
- `prose_gate.py commit-msg` run on every commit message.
