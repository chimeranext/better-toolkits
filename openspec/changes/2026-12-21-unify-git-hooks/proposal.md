# Proposal — one installation path for git hooks

**Change:** `2026-12-21-unify-git-hooks`
**Domain:** `area:meta` (shared hooks, governance)

## Why

The hooks installed in `.git/hooks/` are hand-made and drifted from the
canonical sources in `shared/hooks/git/githooks/`. Observed on
2026-12-21 in the root checkout:

- `core.hooksPath` is unset, so `.git/hooks/` is authoritative.
- `pre-commit` and `pre-push` are both the pre-commit framework shim
  (generated file id `138fd403...`), not the canonical scripts.
- The previous chain is parked as `pre-push.legacy`, plus a
  `post-commit` hook, with no record of what the legacy chain covers.
- `shared/hooks/git/githooks/pre-push`, `pre-commit`, and
  `check-evidence-location.sh` exist as canonical sources.
- There is no `.githooks/` directory and no documented installer.

Consequence: whether the active chain still runs every canonical check
is unknown, and the legacy backup can rot silently. An unverified
difference between installed and canonical hooks is a governance risk:
guards that are believed active may not be.

## What we will build

1. One documented installer, `shared/bootstrap/scripts/install-git-hooks.sh`,
   that sets the hook path and installs/wires the canonical hooks in an
   idempotent way (framework shim for `pre-commit` plus the canonical
   checks).
2. A parity check that lists each canonical hook check and whether the
  active chain runs it. A missing check is a failure, not a warning.
3. A documented disposition for `pre-push.legacy`: either its checks are
  covered by the active chain (then delete it), or they are not (then
  they are ported before deletion). No silent backup.
4. A runbook entry for a fresh clone: install, verify, done.

## Success criteria

- [ ] `install-git-hooks.sh` is idempotent and safe to re-run.
- [ ] The parity check fails when any canonical check is absent from
  the active chain.
- [ ] `pre-push.legacy` is either proven redundant and removed, or its
  unique checks are ported.
- [ ] The root checkout passes the parity check after install.
- [ ] Docs state the one path; no second undocumented mechanism remains.

## Out of scope

- Hook logic changes: this change installs and verifies the existing
  canonical checks.
- Rea-practice or other consumer repos: same installer can be adopted
  later.
- CI: server-side checks are independent.
