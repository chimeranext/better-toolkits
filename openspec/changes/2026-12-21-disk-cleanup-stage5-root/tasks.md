# Tasks

- [x] Open change, dedicated worktree, and draft PR from first commit
- [ ] Fix pre-elevation default roots (never `/`; resolve under real `$HOME`)
- [ ] Raise discovery depths: `$HOME` fallback 4 -> 6, whole-disk 5 -> 8
- [ ] Fail loud: zero discovered repositories exits non-zero with `ERROR`; always print discovered count
- [ ] Extend `test-disk-cleanup.sh`: default discovery, empty-tree failure, explicit override regression
- [ ] Run disk-cleanup tests (and shellcheck if harness provides it)
- [ ] Push to draft PR, wait for green checks, mark ready (merge only with HITL)
