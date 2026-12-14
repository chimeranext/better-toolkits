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
