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
- No merge-method policy changes in this change.

## Impact

- Affected standards: GGT, BrS.
- Affected tooling: `scripts/ci/audit-repo-gitflow.sh`, PRDS detector.
- Affected protocols: merge-advisor, ready-to-review-mergeable,
  toolkits-initial-setup.
