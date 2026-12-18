# fix-stack-scope-transitive

## Why

The stack-scope detector (`toolkits/make-no-mistakes-toolkit/scripts/check-pr-stack-scope.sh`)
only resolved one direct hop (`other_base == HEAD_BRANCH` or
`CURRENT_BASE == other_head`). In a declared three-level stack such as
`#248 → #246 → #233`, the two-hop ancestor #233 looked like an accidental
superset and blocked with exit 1.

A second defect: when the script ran from the trunk checkout (`dev`), every
PR targeting `dev` matched the direct-base branch and the script reported a
declared stack for each one. The trunk checkout must report not applicable.

## What changes

- The detector exits 0 with `not applicable (checked-out branch is the base branch)`
  when the checked-out/head branch equals the base branch or the repository
  default (trunk) branch.
- The detector builds the declared stack map (`headRefName → baseRefName`)
  from open PRs and walks the chain transitively. An open PR that is a
  declared ancestor or descendant in the chain reports `OK: declared stack`
  and does not block.
- Containment outside the declared chain stays fail-closed (BLOCKED, exit 1).
- Tooling/usage errors keep exit 2.
- The ready-to-review-mergeable protocol documents the transitive stack rule.
- The make-no-mistakes plugin version bumps by one patch for the protocol change.

## Non-goals

- No merge automation and no change to GitHub PR state.
- No new dependency; only `git`, `gh`, and `jq` as before.
- No change to consumer repositories or bootstrap installers.

## Success criteria

- `--pr 248` from the `feat/cadop-remaining-skills` worktree exits 0.
- `--pr 246` and `--pr 233` exit 0 from their stack worktrees.
- An independent PR such as `--pr 229` exits 0.
- A synthetic accidental superset outside the declared chain exits 1.
- Running from the main checkout on `dev` prints `not applicable` and exits 0.
- `openspec validate fix-stack-scope-transitive` passes.
