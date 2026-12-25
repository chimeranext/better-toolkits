# Proposal

Change ID: `fix-origin-head-default-ref`
Domain: `area:meta`

## Why

GGT sets `dev` as the GitHub default branch and audits that setting.
The local symbolic ref `origin/HEAD` is separate: git writes it once at
clone time and never follows a later default-branch change.
A clone made while `main` was the default keeps resolving to `main`.
Tools that read the remote head instead of the GitHub setting then open
PRs against the wrong base. This happened in the owner's clone: Cursor
opened PRs against `main` while GitHub reported `dev`.
No script or standard mentioned `origin/HEAD`, so nothing detected or
fixed it.

## What Changes

- `audit-repo-gitflow.sh` checks the local clone's `origin/HEAD` against
  the repo default branch and fails with the fix command.
- `provision-dev-branch.sh` refreshes `origin/HEAD` after it sets the
  default branch.
- `gitflow-trunk.md` documents the rule.
- Add the OpenSpec change with a delta spec, tasks, and evidence.

## Capabilities

### Modified Capabilities

- `gitflow-trunk`: local clone alignment with the default branch.

## Impact

- Code: two bootstrap scripts.
- Docs: one engineering standard.
- No marketplace bump: `shared/bootstrap/scripts/` and
  `shared/references/` are outside every plugin release prefix.

## Non-goals

- No change to the GitHub default branch itself (already `dev`).
- No automatic rewrite of other people's clones; the audit reports, the
  owner fixes.
- No change to Cursor's own settings.

## Success criteria

- `audit-repo-gitflow.sh` reports `local origin/HEAD -> origin/dev` PASS in
  an aligned clone.
- The audit reports FAIL with the fix command in a clone whose `origin/HEAD`
  points to `main`.
- `provision-dev-branch.sh` leaves `origin/HEAD` pointing at the default.
- `gitflow-trunk.md` states the rule and the fix command.
