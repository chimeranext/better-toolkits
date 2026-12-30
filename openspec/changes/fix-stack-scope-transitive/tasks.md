# Tasks — fix-stack-scope-transitive

- [x] Reproduce the #248 false BLOCKED (exit 1) and the trunk-checkout false declared-stack report.
- [x] Add trunk/base-branch early exit with `not applicable (checked-out branch is the base branch)`.
- [x] Walk the declared stack map transitively for ancestors and descendants of the current PR.
- [x] Keep fail-closed BLOCKED (exit 1) for containment outside the declared chain.
- [x] Keep exit 2 for tooling and usage errors.
- [x] Document transitive declared stacks in the ready-to-review-mergeable protocol.
- [x] Bump the make-no-mistakes plugin version to 2.0.4 in plugin.json and marketplace.json.
- [x] Verify #248, #246, #233, #229, a synthetic accidental superset, and the trunk checkout.
- [x] Record before/after evidence in `evidence/evidence-stack-scope.md`.
- [x] Run `openspec validate fix-stack-scope-transitive`.
