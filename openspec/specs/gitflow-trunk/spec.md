# gitflow-trunk Specification

## Requirements

### Requirement: Local clones align origin/HEAD with the default branch

`origin/HEAD` SHALL resolve to the repository default branch in every clone.
The GGT audit SHALL report a mismatch as a failure with the repair command.
The dev-branch provisioning script SHALL refresh the ref after it sets the
default branch.

#### Scenario: Aligned clone passes

- **WHEN** `audit-repo-gitflow.sh --repo <owner/repo>` runs in a clone whose `origin/HEAD` is `origin/dev` and the repo default is `dev`
- **THEN** it reports `PASS  local origin/HEAD -> origin/dev`

#### Scenario: Stale clone fails with the fix

- **WHEN** the same clone has `origin/HEAD` pointing at `origin/main`
- **THEN** the audit reports `FAIL  local origin/HEAD -> origin/dev` and prints `run: git remote set-head origin -a`

#### Scenario: Provisioning refreshes the ref

- **WHEN** `provision-dev-branch.sh --repo <owner/repo>` runs in a clone
- **THEN** it prints the resulting `origin/HEAD` and leaves it pointing at the default branch
