# Proposal

Change ID: `2026-12-22-marketplace-versioning-fix`
Domain: `ci:marketplace-versioning`

## Why

The `sync` subcommand of `marketplace_versioning.py` does not synchronize
anything. It only compares marketplace versions with plugin versions, prints
`DRIFT:` lines, and exits 1. The pre-commit hook that runs it fails with no
remediation instruction. When `marketplace.json` has a git merge conflict,
no repository tool can resolve it: during the 25-PR merge sequence of
2026-12-22 the resolution had to be improvised in a throwaway script
outside the repo.

## What Changes

- Rename the check-only behavior to `verify`. Keep `sync` as a deprecated
  alias with identical behavior.
- `verify` prints the exact remediation command when drift exists.
- Add `fix`: rewrite marketplace entry versions from each `plugin.json`.
- Add `fix --merge`: resolve a conflicted `marketplace.json` by a 3-way
  union of entries from git stages 1/2/3, with versions taken from the
  resolved `plugin.json` files on disk.
- Point the pre-commit hook and the CI workflow at `verify`.
- Add unit tests for `verify`, `fix`, the `sync` alias, and the merge union.

## Capabilities

### Modified Capabilities

- `marketplace-versioning`: verification naming, remediation output, and
  mechanical repair of marketplace drift and merge conflicts.

## Impact

- `.github/scripts/marketplace_versioning.py`
- `.github/scripts/test_marketplace_versioning.py` (new)
- `.github/scripts/test-marketplace-versioning.sh`
- `.pre-commit-config.yaml`
- `.github/workflows/marketplace-versions.yml`

## Non-goals

- No change to bump discipline (`check` / `write` semantics unchanged).
- No change to plugin versions or `marketplace.json` content.
- No auto-fix inside CI: CI stays read-only and runs `verify`.

## Success criteria

- `verify` fails on drift and prints the `fix` command.
- `fix` makes a drifted tree pass `verify`, and a second run changes nothing.
- `fix --merge` loses no plugin entry when both sides added entries.
- `sync` still runs and returns the same verdict as `verify`.
- Unit tests pass locally and in CI paths that run the script tests.
