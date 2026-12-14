# GGT — GitFlow + Trunk-based (doctrina)

## Purpose

Standardize a hybrid model: GitFlow with a long-lived `dev`, plus trunk-based
quality on `main`. Every repo SHALL be auditable against this setup.

## Model

- `dev` (develop) — long-lived integration branch; features come from `dev`.
- `main` — production/trunk; only releases land here via merge commit.
- Feature branches: created from `dev`, integrate back to `dev` by
  **rebase** (linear history in `dev`).
- `dev` → `main` (release): **merge commit** (first-parent traceability).

## Repo invariants

1. Default branch is `dev` (integration); `main` exists as the protected
   trunk (configurable; audit flag `--require-dev` asserts `dev` too).
2. `allow_squash_merge: false` (NSQ) and `allow_merge_commit: true`,
   `allow_rebase_merge: true`.
3. Ruleset on `main` (`main-founders-only`): `allowed_merge_methods = ["merge"]`,
   no `required_linear_history`.
4. Ruleset on `dev` when present: no method restriction; PRDS/status checks
   apply.
5. Tooling: rebase is the convention for feature→`dev`; merge commit for
   `dev`→`main`.

## Why `dev` is the default

Feature PRs land on `dev` (rebase). Setting `dev` as the default branch
makes the un-flagged `--base` resolve to `dev` deterministically — no
operator must remember to pass `--base dev`. TLA+ model:
`scripts/tla/branch-default/BranchDefault.tla` (TLC: default=`dev` PASS.
Default=`main` yields a Safety counterexample).

## Audit

`scripts/ci/audit-repo-gitflow.sh --repo <owner/repo> [--require-dev]`
checks invariants 1–4 and reports PASS/FAIL per item.

## Awareness

- `/ready-to-review-mergeable` and `/merge-advisor` SHALL use the branch model to
  select/expect the merge method (merge on `main`, rebase into `dev`).
- `/toolkits-initial-setup` SHALL run a **repo-initial-setup** step that
  provisions this model and runs the audit (split from harness-initial-setup).

## References

- **BrS** branching strategy; **MPH** main protections; **NSQ** no-squash.
