# GitFlow + Trunk-based Specification

## Requirements

### Requirement: Canonical integration branch name

The long-lived integration branch SHALL be named `dev`. The word develop
MAY appear once as an explanatory gloss. Feature branches SHALL target
`dev` by default, and releases SHALL land from `dev` to `main` by merge
commit.

#### Scenario: Audit passes on a compliant repository
- **WHEN** the GGT audit runs with `--require-dev` against a repository
  whose default branch is `dev`
- **THEN** the default-branch and existence checks report PASS

#### Scenario: Legacy flag remains accepted
- **WHEN** the GGT audit runs with `--require-develop`
- **THEN** it behaves like `--require-dev`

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
