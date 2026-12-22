# Proposal — disk-cleanup stage 5 root resolution and fail-loud discovery

**Change:** `2026-12-21-disk-cleanup-stage5-root`
**Domain:** `area:meta` (make-no-mistakes toolkit, disk-cleanup)

## Why

On 2026-12-21, disk-cleanup stage 5 (`build-artifacts --apply`) ran
under elevation and reported success while discovering zero work
repositories (measured gain: 0 B). A second run with explicit
`WORK_REPO_ROOT` / `BUILD_SCAN_ROOT` environment values found 76 repos
and gained 11 GB. The first run was a false success: an empty
discovery result exited 0 with no error. A silent empty success is a
suppressed signal (Jidoka, StS) and must not be possible.

Root cause (full chain in `design.md`):

1. Pre-elevation defaults resolve both scan roots to `/`
   (disk-cleanup.sh lines 433-434) and always pass them through
   elevation, which overrides the sane `$HOME/Documentos/GitHub`
   default at line 526.
2. Discovery depths do not reach real repository layouts:
   `find / -maxdepth 3` from the wrong root, a whole-disk fallback at
   maxdepth 5 (real `.git` depth is 6), and a `$HOME` fallback at
   maxdepth 4 (real depth is 5).

## What we will build

1. Resolve the pre-elevation defaults to `$HOME/Documentos/GitHub`
   (never `/`) for both roots. Explicit environment overrides keep
   working unchanged.
2. Raise discovery depths to cover the real layouts: designated-root
   scan stays at maxdepth 3 (repo `.git` is depth 3 below the GitHub
   root); `$HOME` fallback rises from 4 to 6; the whole-disk fallback
   rises from 5 to 8 and keeps its system-directory prunes.
3. Fail loud: when discovery still finds zero repositories, print an
   `ERROR` with the roots and depths tried and exit non-zero. Always
   print the discovered repository count. Empty discovery is never a
   silent success.
4. Extend `test-disk-cleanup.sh` with fixture cases: default-root
   discovery, empty-tree failure, explicit override still honored.

## Success criteria

- [ ] Elevated stage 5 with no environment overrides discovers the
      same repositories as the explicit-root run on the same tree.
- [ ] Zero-repository discovery exits non-zero with an `ERROR` line
      naming roots and depths; no silent success path remains.
- [ ] New fixture tests pass; existing disk-cleanup tests still pass.
- [ ] Deletion classes, elevation gate, and dialog flow unchanged.

## Out of scope

- Stage semantics: which artifacts are deleted does not change.
- Windows PowerShell twin (`disk-cleanup-build.ps1`): check for the
  same defect during apply; fix only if the same pattern exists.
- Stages 1-4.
