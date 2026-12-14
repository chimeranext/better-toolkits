# Canonical dev branch name

## Why

The integration branch is canonically named `dev` (like `stage` for staging
and `main` for production). The word develop is kept only as an explanatory
gloss so every reader understands the role. Standards, the GGT audit, and
the merge protocols still name the branch `develop`, which drifts from the
canonical name and from repos that already use `dev`.

## What changes

- GGT and branching-strategy standards name the integration branch `dev`.
- The GGT audit checks for a `dev` default branch and a `dev` branch.
  The legacy `--require-develop` flag remains accepted as an alias.
- Merge protocols and PRDS integration-base detection treat `dev` as the
  canonical integration base.
- PR merges always use merge commits (`--merge`) into `dev` and `main`;
  rebase only updates a branch locally. This also resolves the existing
  contradiction between GGT (rebase into the integration branch) and the
  merge discipline in the agent profile (always `--merge`).
- Post-merge unlinking is codified: delete the merged branch locally and
  remotely (except `main`/`dev`) and remove its worktree. The main working
  tree stays on `dev` and clean, always branched fresh from `origin/dev`.
- The sweep exempts long-lived bases (`main`/`dev`) from PR coverage.
- Worktree symlink sharing is restricted to dependency directories
  (`node_modules`, venvs); compiled outputs stay local to the worktree.
- Initial-setup replication is wired: Phase 5 vendors the git workflow hooks
  and runs the BGI gate, Phase 6 probes hooks/sweep/profile, and Phase 7b
  provisions `dev`, the default branch, and the `dev` ruleset with explicit
  idempotent commands, plus project-docs branch-name alignment.

## Impact

- Affected standards: GGT, BrS.
- Affected tooling: `shared/bootstrap/scripts/audit-repo-gitflow.sh`, PRDS detector.
- Affected protocols: merge-advisor, ready-to-review-mergeable,
  toolkits-initial-setup.
