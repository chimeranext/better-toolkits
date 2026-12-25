# Stack Scope Detection Specification

## ADDED Requirements

### Requirement: Declared stack chains resolve transitively

The detector SHALL build a map from `headRefName` to `baseRefName` for open
pull requests and SHALL treat an open pull request as a declared stack member
when it is an ancestor or a descendant of the checked-out branch in that
declared chain. Declared stack members SHALL report `OK: declared stack` and
SHALL NOT produce a violation.

#### Scenario: Three-level declared stack ancestor

- **WHEN** the checked-out branch is the head of PR #248 whose base is
  `feat/cadop-tool-op`, that base is the head of PR #246 whose base is
  `feat/content-creator-toolkit`, and PR #233 is `feat/content-creator-toolkit`
- **THEN** the detector reports `OK: declared stack` for PR #233 and exits 0

#### Scenario: Declared stack descendant

- **WHEN** the checked-out branch is the base of a chain of declared open pull
  requests one or more levels down
- **THEN** the detector reports `OK: declared stack` for each descendant and
  exits 0

#### Scenario: Accidental superset outside the declared chain

- **WHEN** an open pull request branch is contained in the checked-out branch's
  commits but is not an ancestor or descendant in the declared stack chain
- **THEN** the detector reports `BLOCKED` and exits 1

### Requirement: Trunk and base checkouts are not applicable

The detector SHALL exit 0 with the message
`not applicable (checked-out branch is the base branch)` when the head branch
equals the base branch or the repository default branch.

#### Scenario: Running from the dev checkout

- **WHEN** the detector runs from the main checkout on `dev` with base `dev`
- **THEN** it prints `not applicable (checked-out branch is the base branch)`
  and exits 0
- **AND** it does not report a declared stack for unrelated pull requests

### Requirement: Tooling errors keep exit 2

The detector SHALL preserve exit 2 for missing required commands, unknown
arguments, or an unresolvable repository.

#### Scenario: Unknown argument

- **WHEN** the detector receives an unsupported argument
- **THEN** it prints the usage text and exits 2
