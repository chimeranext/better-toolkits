# Design — stage 5 root cause and countermeasures

## Root cause chain (observed 2026-12-21, disk-cleanup.sh @ dev f1016422)

1. Lines 433-434 (pre-elevation, unprivileged user):
   `build_scan_root="${BUILD_SCAN_ROOT:-/}"` and
   `work_repo_root="${WORK_REPO_ROOT:-/}"`.
2. Lines 477/480 re-exec under pkexec/sudo passing those values as
   environment, explicitly to survive `$HOME` becoming `/root`.
3. Line 526 default `WORK_ROOT="${WORK_REPO_ROOT:-$HOME/Documentos/GitHub}"`
   never applies, because the elevation path always sets the variable
   (to `/` when the caller set nothing).
4. Line 527 `[ -d "$WORK_ROOT" ]` is true for `/`, so line 528 runs
   `find / -maxdepth 3 -name .git`. Real repositories live at
   `/home/<user>/Documentos/GitHub/<org>/<repo>/.git` (depth 6): the
   scan finds nothing relevant.
5. Line 531 whole-disk fallback is unreachable in this path (the
   `if` branch was taken) and would still miss at maxdepth 5.
6. Lines 549-556 `$HOME` fallback triggers only when the repo file is
   empty; its maxdepth 4 also misses depth-5 `.git` directories.
7. With an empty repo list the stage collects nothing, deletes
   nothing, and returns 0. False success.

Contributing condition: none of the three discovery branches prints
its result count, so the operator cannot distinguish "clean disk"
from "blind scan".

## Countermeasures (root cause first, then guard)

1. **Defaults (cause).** Lines 433-434 resolve to
   `$HOME/Documentos/GitHub` instead of `/`, still resolved before
   elevation (line 428 comment already mandates resolving the real
   paths pre-elevation). `BUILD_SCAN_ROOT` mirrors the same default:
   stage 5 scans artifacts only inside discovered repos, so the
   whole-disk root is never the operative scope.
2. **Depths (enabler).** Designated root maxdepth 3 (correct for
   `<root>/<org>/<repo>/.git`); `$HOME` fallback 4 -> 6; whole-disk
   fallback 5 -> 8 with existing prunes (`/proc`, `/sys`, `/dev`,
   `/run`, `/tmp`, `/snap`, `/usr`).
3. **Fail loud (guard).** After all discovery: if the repo file is
   empty, print `ERROR: stage 5 discovered 0 repositories` with
   roots/depths tried and return 1. Print `Discovered N repositories`
   on every run. Applies to list-only and apply modes alike: a blind
   listing is also a false signal.

4. **Per-uid scratch (discovered during apply).** The scratch dir was
   fixed at `/tmp/opencode/disk-cleanup-build`. An elevated run leaves
   root-owned files there, so a later unprivileged run dies at
   `repos.txt: Permiso denegado` with a bare bash error. Suffix the
   scratch with `$(id -u)` so root and user runs never share state.

## Alternatives rejected

- Raise depths only: the stage stays blind whenever roots default to
  `/`, and silence remains. Symptom fix.
- Fail loud only: the stage becomes unusable under elevation unless
  the operator performs the environment workaround forever. Guard
  without cause fix.
- Remove the elevation re-exec: breaks the documented `/root` HOME
  problem the re-exec exists to solve (lines 429-432, 473-475).

## Test plan

Extend `toolkits/make-no-mistakes-toolkit/scripts/test-disk-cleanup.sh`
following its existing fixture patterns:

1. Fixture HOME tree `Documentos/GitHub/org/repo/.git` plus a fake
   `node_modules`: stage 5 discovery with no roots set finds the repo.
2. Empty fixture tree: discovery fails non-zero, `ERROR` line names
   roots and depths.
3. Explicit `WORK_REPO_ROOT` override still scopes discovery exactly
   as before (regression guard for the 2026-12-21 manual workaround).
4. Run the full existing test file; run shellcheck if the harness
   provides it.

If the monolithic script cannot isolate discovery for tests, extract
a `discover_repos` function with the smallest possible diff; do not
restructure beyond that.

## Risk

Low. Stage 5 still requires the same elevation plus explicit user
authorization dialog; only root resolution, depths, and the empty
result handling change. The failure mode flips from silent no-op to
loud stop, which is the intent.
