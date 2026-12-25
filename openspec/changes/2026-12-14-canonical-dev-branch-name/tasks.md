# Tasks

- [x] Rename the integration branch in GGT and BrS standards.
- [x] Update the GGT audit script and TLA+ model text to `dev`.
- [x] Update merge and setup protocols to the canonical name.
- [x] Add `dev` to PRDS integration-base detection.
- [x] Verify with the GGT audit and targeted greps.
- [x] Unify PR merge method to merge commits in GGT and merge protocols.
- [x] Codify post-merge unlinking, fresh-base creation, and main worktree on `dev`.
- [x] Port git workflow enforcement hooks with sandbox tests.
- [x] Exempt `main`/`dev` bases from sweep PR coverage.
- [x] Restrict worktree symlink sharing to dependency directories.
- [x] Wire cascade into initial-setup: githooks vendoring (Phase 5), probes (Phase 6), explicit `dev` provisioning and docs alignment (Phase 7b).
- [x] Block rebase and bare PR merges mechanically in the shared shell detector (SSOT plus vendored copies and tests).
- [x] Add idempotent provision, githooks installer, and branch-name checker scripts; dogfood each one.
- [x] Ship cascade installers under `shared/bootstrap/scripts/` (githooks, BGI gate, sweep engine, provision) so projects receive them via the bootstrap plugin instead of self-control scripts only; dogfood vendoring in a sandbox repo.
- [x] Codify the evidence home in WTD and the subordinate template; enforce it with a git hook and a detector HARD rule.
