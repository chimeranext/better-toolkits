# MfS — Makefile Scripts Only (doctrine)

> Policy SSOT: every Make target is a thin wrapper over a versioned,
> idempotent script. This file is the doctrinal source.
> `shared/hooks/makefile-scripts/README.md` and `detect.py` enforce it.
> They do not replace it.

## Doctrine

1. **Makefile recipes call scripts only.** Each recipe line under a target
   MUST invoke a versioned script under `scripts/` (or a documented twin
   such as `shared/bootstrap/scripts/` in this monorepo). Examples:
   - `./scripts/dogfood-local.sh`
   - `bash scripts/compose-up.sh`
   - `@./scripts/foo.sh` (Make allows the quiet `@` prefix)
2. **No inline recipes.** Forbidden in the Makefile body: `docker compose …`,
   `flock …`, `pnpm …`, `npm …`, `echo …` as the recipe, `test …`,
   `$(MAKE) -C …`, multi-line shell loops, and any other logic that is not
   a script invocation.
3. **Scripts are the SSOT for local automation.** They MUST be:
   - checked into git (versioned)
   - idempotent (`set -euo pipefail` for bash. Safe to re-run. Do not wipe
     secrets or volumes unless the script name and header say so)
   - DRY (shared helpers under `scripts/lib-*.sh` or equivalent. Do not
     duplicate the same compose/env dance in two targets)
4. **New target = new script first.** Add `scripts/<name>.sh` (or `.ps1` for
   the Windows twin), then a one-line Makefile entry.
5. **Worktrees inherit the same Makefile + scripts.** Do not leave a
   worktree with inline Make recipes while the primary checkout is thin.
6. **Windows twin.** `Makefile.windows` follows the same rule with
   PowerShell scripts (`.ps1`) under `scripts/`.

## Rationale (why)

- Inline Make recipes drift across worktrees. They are hard to review as
  units. They break dogfood when half-applied (for example Authentik
  `Setup=false` with a usable admin and a broken `/setup` path).
- Scripts are greppable, testable, and reusable from CI and agents without
  re-encoding the same steps in Make syntax.
- Idempotence + versioning closes the gap between “works once on my laptop”
  and “safe to re-run for the next agent”.

## Application

- **Agents** (Claude/OpenCode/Cursor): when adding or changing Make targets,
  write the script first. Keep the Makefile thin. Org Cursor rules can
  point here (for example VainillaCode `makefile-scripts-only.mdc`).
- **CI / pre-commit / audit:** run
  `python3 shared/hooks/makefile-scripts/detect.py --makefile <path>`
  (or `--root <repo>` to scan every `Makefile`). Exit 2 = deny.
- **Dogfood:** re-running `make <target>` twice must not require manual
  cleanup (unless the script is explicitly destructive and named as such).

## Non-goals

- This does not ban `package.json` scripts, Taskfiles, or Justfiles. Those
  tools SHOULD follow the same spirit (thin entry → versioned script) when
  a repo already uses Make as the human entry point.
- This does not require every shell one-liner in docs to live under
  `scripts/`. Only **Make target recipes** are in scope.

## References

- Detector: `shared/hooks/makefile-scripts/detect.py`
- Hook README: `shared/hooks/makefile-scripts/README.md`
- Related: **Jidoka** (stop on anomaly), **StS** (never discard streams in
  those scripts), **RDP** (single SSOT — the script, not a duplicated
  Make recipe).
