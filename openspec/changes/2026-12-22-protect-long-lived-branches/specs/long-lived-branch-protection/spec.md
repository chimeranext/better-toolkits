# long-lived-branch-protection Specification

## Purpose
Keep `main` and `dev` undeletable in consumer repositories: a fail-closed
client hook denies destructive commands, and server-side protection makes the
branches undeletable even for admins.

## ADDED Requirements

### Requirement: Hook denies deletion of main or dev
The `deny-delete-main-dev` hook SHALL deny any shell command that deletes
`main`, `dev`, `refs/heads/main`, or `refs/heads/dev` from a repository, in any
of these forms: `git push --delete`, `git push -d`, refspec `:dst`, force
refspec `+dst`, `--mirror`, `--all`, or `gh api` DELETE on
`git/refs/heads/(main|dev)`.

#### Scenario: Exact refs only
- **WHEN** the command is `git push --delete origin feature-main-cleanup`
- **THEN** the hook allows it

#### Scenario: Delete form is denied
- **WHEN** the command is `git push origin --delete main`
- **THEN** the hook denies it

#### Scenario: Piped form is denied
- **WHEN** the command is `echo x | xargs -n1 git push origin --delete dev`
- **THEN** the hook denies it

#### Scenario: Force refspec is denied
- **WHEN** the command is `git push origin +main`
- **THEN** the hook denies it

#### Scenario: Mirror is denied
- **WHEN** the command is `git push --mirror origin`
- **THEN** the hook denies it

### Requirement: Hook denies merging a PR whose head is main or dev
Because `delete_branch_on_merge=true` deletes the PR head after merge, the hook
SHALL deny `gh pr merge N` when PR `N` has `main` or `dev` as head. When the
head cannot be read, the hook SHALL deny (fail-closed).

#### Scenario: Head query fails
- **WHEN** `gh pr view` fails (no auth or no network)
- **THEN** the hook denies the merge

#### Scenario: Feature head is allowed
- **WHEN** PR `N` has head `feature/x`
- **THEN** the hook allows `gh pr merge N`

### Requirement: Hook fails closed on unparsable input
The hook SHALL deny when the payload is not valid JSON or when the command
cannot be parsed.

#### Scenario: Invalid JSON
- **WHEN** the hook receives `not-json`
- **THEN** it answers `{"permission":"deny", ...}`

### Requirement: Server-side protection is idempotent and non-destructive
`protect-long-lived-branches.sh` SHALL upsert a ruleset named
`Never delete main or dev` with `bypass_actors: []`, rules `deletion` and
`non_fast_forward` for `refs/heads/main` and `refs/heads/dev`, and SHALL ensure
classic protection with `enforce_admins=true`, `allow_deletions=false`,
`allow_force_pushes=false`, preserving existing required checks, reviews and
restrictions. It SHALL support `--dry-run`.

#### Scenario: Existing checks survive
- **WHEN** `main` already has required status checks and reviews
- **THEN** after the script runs they are still configured

#### Scenario: Dry run mutates nothing
- **WHEN** the script runs with `--dry-run`
- **THEN** it prints the planned API calls and performs no writes

### Requirement: Audit reports missing protection
`audit-repo-gitflow.sh` SHALL report PASS/FAIL per long-lived branch for
deletion protection, admin enforcement, and force-push protection.

#### Scenario: Missing protection is visible
- **WHEN** `dev` has `allow_deletions=true`
- **THEN** the audit prints FAIL for `dev` deletion protection
