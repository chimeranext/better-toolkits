# Design — fix-stack-scope-transitive

## Toolkit paths touched

- `toolkits/make-no-mistakes-toolkit/scripts/check-pr-stack-scope.sh`
- `toolkits/make-no-mistakes-toolkit/references/ready-to-review-mergeable/protocol.md`
- `toolkits/make-no-mistakes-toolkit/.claude-plugin/plugin.json`
- `.claude-plugin/marketplace.json`

## Shared hooks impacted

None. The script remains a standalone shell gate invoked by the
ready-to-review-mergeable pipeline and other callers.

## Multi-harness adapter impacts

No adapter code changes. Claude, Cursor, and OpenCode all invoke the same
protocol markdown and shell script, so the behavior is shared across harnesses.

## Decision

1. Resolve the default branch with `gh repo view --json defaultBranchRef` and
   fall back to `main`. If `HEAD_BRANCH` equals `BASE_BRANCH` or the default
   branch, print `not applicable (checked-out branch is the base branch)` and
   exit 0 before any PR scan.
2. Load the open PR list once into a temporary JSON file. Provide a
   `base_of <head>` lookup and a cycle-safe `chain_contains <start> <target>`
   walk that stops at the base or trunk branch.
3. For each open PR other than the current head:
   - Direct base relations keep their existing `OK: declared stack` messages.
   - If the other head is in the ancestor chain from `CURRENT_BASE`, report
     `OK: declared stack` as a declared ancestor.
   - If the other PR's base chain contains `HEAD_BRANCH`, report
     `OK: declared stack` as a declared descendant.
   - Otherwise keep the existing git merge-base containment check and
     fail-closed BLOCKED exit 1 behavior.
4. Exit 2 stays reserved for missing commands, unknown arguments, or an
   unresolvable repository.

## Risks and mitigations

- **Cycle in misconfigured PR bases:** guarded by a visited set and a depth cap.
- **Fail-open on unexpected gh failure:** the trunk lookup falls back to `main`
  only; the PR list call keeps `set -e` so failure exits non-zero (tooling
  error). Containment decisions still rely on git merge-base.
- **False declared-stack acceptance:** membership is limited to the declared
  `headRefName → baseRefName` map, so accidental supersets outside the chain
  still block.
