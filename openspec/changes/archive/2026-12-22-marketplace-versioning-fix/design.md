# Design

## Context

`cmd_sync` (lines 238-254 at change time) loads plugins from
`marketplace.json`, compares each version with its `plugin.json`, prints
`DRIFT:` per mismatch, and returns 1. It never writes a file. The name
promises a repair that does not exist.

`check` already prints a remediation (`run: … write --range …`). `verify`
must do the same for drift: print the `fix` command.

## Decisions

1. **Canonical name `verify`, alias `sync`.** `cmd_verify` holds the
   current logic plus a remediation footer. `cmd_sync = cmd_verify` keeps
   old invocations (docs, muscle memory, external tooling) working with
   identical verdicts. The alias is marked deprecated in `--help`.
2. **`fix` without flags rewrites versions only.** For each marketplace
   entry whose `plugin.json` exists and parses, set `entry["version"]` to
   the plugin version. Other fields stay untouched. Missing plugin files
   warn and skip the entry, mirroring `verify`.
3. **`fix --merge` performs the 3-way union.** Input stages come from
   `git show :1:<path>`, `:2:<path>`, `:3:<path>` (base, ours, theirs).
   The union is a pure function:
   - Entry order: base order first, then ours-only additions, then
     theirs-only additions.
   - Per entry, fields changed on one side win; a field changed on both
     sides to different values logs a warning to stderr and the later
     side (theirs) wins.
   - `version` is always overwritten from the resolved `plugin.json`
     on disk when that file parses (the post-resolution authority).
   - Top-level document fields come from theirs.
   - Output uses `json.dumps(..., indent=2)` with default ASCII escaping,
     matching `write_marketplace_version` formatting. No encoding churn.
   - If any stage is missing, exit 2 with a clear message and do not
     touch the file.
4. **Hook and CI call `verify`.** The hook id `marketplace-version-sync`
   stays (state continuity); only the entry changes. CI keeps the job id
   `sync-and-check` (required status context) and changes the step
   command and display name.
5. **Tests are pure-function plus fixture based.** A new
   `test_marketplace_versioning.py` imports the module, points `ROOT` /
   `MARKETPLACE` at a temporary fixture tree, and covers verify drift,
   fix idempotence, alias parity, and the union rules. The shell smoke
   test gains a `verify` call and runs the Python tests.
