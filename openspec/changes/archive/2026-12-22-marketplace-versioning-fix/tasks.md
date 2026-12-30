# Tasks

- [x] Add `cmd_verify` with remediation output; keep `sync` as deprecated alias
- [x] Add `fix` (versions from plugin.json, idempotent)
- [x] Add pure `union_marketplace` 3-way helper plus `fix --merge` stage reader
- [x] Register `verify` and `fix` subcommands; update module docstring
- [x] Point pre-commit hook entry and CI workflow step at `verify`
- [x] Add `test_marketplace_versioning.py` (verify drift, fix, alias, union)
- [x] Update `test-marketplace-versioning.sh` to run `verify` and the unit tests
- [x] Run unit tests, shell smoke test, sync/verify on the real tree, and `check`
- [x] Push to the draft PR and wait for green checks
