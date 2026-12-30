# marketplace-versioning Specification

## Purpose

Keep `.claude-plugin/marketplace.json` versions consistent with each plugin's
`plugin.json`: verify drift with a remediation command, repair it, and resolve
merge conflicts by a three-way union.

## Requirements

### Requirement: Verify reports drift with a remediation command

`verify` SHALL exit 1 when a marketplace entry version differs from its
`plugin.json` version, and SHALL print the `fix` command to run.

#### Scenario: Drift is reported with the fix command

- **WHEN** a marketplace version differs from its plugin version
- **THEN** `verify` exits 1 and the output names the exact `fix` command

#### Scenario: Clean tree passes

- **WHEN** every marketplace version matches its plugin version
- **THEN** `verify` exits 0

### Requirement: Sync remains a deprecated alias of verify

`sync` SHALL return the same verdict as `verify` for the same tree.

#### Scenario: Alias parity

- **WHEN** `sync` runs on a drifted tree
- **THEN** it exits 1, exactly like `verify`

### Requirement: Fix aligns marketplace versions with plugin files

`fix` SHALL rewrite each marketplace entry version from its `plugin.json`
file and SHALL be idempotent.

#### Scenario: Fix repairs version-only drift

- **WHEN** only versions drift
- **THEN** after `fix`, `verify` exits 0, and a second `fix` changes nothing

### Requirement: Fix merge unions conflicted entries without loss

`fix --merge` SHALL resolve a conflicted `marketplace.json` by union of
the git stages 1/2/3 entries. No plugin entry present on either side
SHALL be lost. Versions SHALL come from the resolved `plugin.json` files.

#### Scenario: Both sides added different plugins

- **WHEN** ours and theirs each added a different plugin entry
- **THEN** the resolved file contains both entries

#### Scenario: Fix merge outside a conflict refuses

- **WHEN** `marketplace.json` has no unmerged stages
- **THEN** `fix --merge` exits non-zero and leaves the file unchanged

### Requirement: Hook and CI invoke verify

The pre-commit hook and the marketplace CI workflow SHALL call `verify`,
not `sync`. The CI job id `sync-and-check` SHALL NOT change.

#### Scenario: Configuration uses the canonical name

- **WHEN** the hook entry and workflow step are inspected
- **THEN** both invoke `marketplace_versioning.py verify`
