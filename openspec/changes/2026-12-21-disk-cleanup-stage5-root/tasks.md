# Tasks

- [x] Open change, dedicated worktree, and draft PR from first commit
- [x] Fix pre-elevation default roots (never `/`; resolve under real `$HOME`)
- [x] Raise discovery depths: `$HOME` fallback 4 -> 6, whole-disk 5 -> 8
- [x] Fail loud: zero discovered repositories exits non-zero with `ERROR`; always print discovered count
- [x] Per-uid scratch dir (root-owned scratch aborted the next unprivileged run)
- [x] Extend `test-disk-cleanup.sh`: default discovery, empty-tree failure, explicit override regression
- [x] Run disk-cleanup tests (22 pass; the 3 failures are the pre-existing `dev` baseline)
- [x] Real-tree check: default roots discover 76 repos (was 0 under the old elevated path)
- [x] Push to draft PR #281; checks green before marking ready
