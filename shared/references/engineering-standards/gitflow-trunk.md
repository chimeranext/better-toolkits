# GGT — GitFlow + Trunk-based (doctrine)

## Purpose

Standardize a hybrid model: GitFlow with a long-lived `dev`, plus trunk-based
quality on `main`. Every repo SHALL be auditable against this setup.

## Model

- `dev` (develop) — long-lived integration branch; features come from `dev`.
- `main` — production/trunk; only releases land here via merge commit.
- Feature branches: created from `dev`, integrate back to `dev` by
  **merge commit** (`--merge`). Never merge a PR with `--rebase` or
  `--squash`; a local rebase only updates a feature branch onto its base.
- `dev` → `main` (release): **merge commit** (first-parent traceability).
- After a feature PR merges, delete the branch locally and remotely
  (except `main`/`dev`) and remove its worktree; the main working tree
  stays on `dev` and clean.

## Repo invariants

1. Default branch is `dev` (integration); `main` exists as the protected
   trunk (configurable; audit flag `--require-dev` asserts `dev` too).
2. `allow_squash_merge: false` (NSQ) and `allow_merge_commit: true`,
   `allow_rebase_merge: true`.
   `delete_branch_on_merge: true` (WTD s5: head branches delete after merge,
   except `main`/`dev`, which carry the `deletion` rule).
3. Ruleset on `main` (`main-founders-only`): `allowed_merge_methods = ["merge"]`,
   no `required_linear_history`.
4. Ruleset on `dev` when present: no method restriction; PRDS/status checks
   apply.
5. Tooling: PR merges always use merge commits (feature→`dev` and
   `dev`→`main`). Rebase exists only as a local branch-update operation,
   never as a PR merge method.

## Why `dev` is the default

Feature PRs land on `dev` (merge commit). Setting `dev` as the default branch
makes the un-flagged `--base` resolve to `dev` deterministically — no
operator must remember to pass `--base dev`. TLA+ model:
`shared/references/tla/branch-default/BranchDefault.tla` (TLC: default=`dev` PASS.
Default=`main` yields a Safety counterexample).

## Local clones: refresh `origin/HEAD`

`origin/HEAD` is a local symbolic ref, set at clone time. It does **not**
follow a later default-branch change, so a clone made while `main` was the
default keeps resolving to `main` forever. Tools that read the remote head
instead of the GitHub setting (Cursor PR creation, some `gh` defaults) then
open PRs against the wrong branch.

- After any default-branch change, and in every existing clone, run:
  `git remote set-head origin -a`
- `provision-dev-branch.sh` refreshes it after setting the default.
- `audit-repo-gitflow.sh` fails a clone whose `origin/HEAD` does not match the
  repo default.

## Audit

`shared/bootstrap/scripts/audit-repo-gitflow.sh --repo <owner/repo> [--require-dev]`
checks invariants 1–4 and reports PASS/FAIL per item.

## Awareness

- `/ready-to-review-mergeable` and `/merge-advisor` SHALL use the branch model to
  select/expect the merge method (merge commit for PRs into `dev` and
  into `main`; never offer rebase or squash PR merges).
- `/toolkits-initial-setup` SHALL run a **repo-initial-setup** step that
  provisions this model and runs the audit (split from harness-initial-setup).

## References

- **BrS** branching strategy; **MPH** main protections; **NSQ** no-squash.
