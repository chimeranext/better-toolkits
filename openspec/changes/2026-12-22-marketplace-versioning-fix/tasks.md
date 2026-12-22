# Tasks

- [ ] Add `cmd_verify` with remediation output; keep `sync` as deprecated alias
- [ ] Add `fix` (versions from plugin.json, idempotent)
- [ ] Add pure `union_marketplace` 3-way helper plus `fix --merge` stage reader
- [ ] Register `verify` and `fix` subcommands; update module docstring
- [ ] Point pre-commit hook entry and CI workflow step at `verify`
- [ ] Add `test_marketplace_versioning.py` (verify drift, fix, alias, union)
- [ ] Update `test-marketplace-versioning.sh` to run `verify` and the unit tests
- [ ] Run unit tests, shell smoke test, sync/verify on the real tree, and `check`
- [ ] Push to the draft PR and wait for green checks
