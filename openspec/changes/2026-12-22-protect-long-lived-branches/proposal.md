# Proposal

- **Change ID:** `protect-long-lived-branches`
- **Domain:** `area:meta`

## Why

On 2026-12-22 GitHub deleted `origin/main` of `VainillaCode/vainilla-engine`
as a side effect of merging PR #42: the PR head was `main` and the repo has
`delete_branch_on_merge=true`, so the merge deleted its own head branch. The
previous ruleset allowed admin bypass, so nothing stopped it.

better-toolkits actively provisions that same risky setting on every consumer:
`shared/bootstrap/scripts/provision-dev-branch.sh` sets
`delete_branch_on_merge=true`, and `audit-repo-gitflow.sh` and
`repo-hygiene` enforce it. That is correct for feature heads, but the toolkit
distributes no guardrail that keeps `main` and `dev` undeletable. A consumer
that follows the bootstrap today can lose `main` exactly the same way.

The guardrail is fail-closed: a hook denies destructive shell commands before
they run, and server-side rulesets make the long-lived branches undeletable
even for admins, bypassing the client entirely.

## What Changes

- New fail-closed hook `deny-delete-main-dev` in `make-no-mistakes-toolkit`
  with one shared `detect.py` and per-harness adapters (Cursor
  `beforeShellExecution`, Claude `PreToolUse`, OpenCode plugin), plus tests.
- New idempotent script `shared/bootstrap/scripts/protect-long-lived-branches.sh`
  that upserts a `Never delete main or dev` ruleset (`bypass_actors: []`,
  `deletion` + `non_fast_forward`) and classic protection
  (`enforce_admins`, no deletions, no force pushes) **without overwriting**
  existing required checks or review rules.
- Bootstrap wiring: `provision-dev-branch.sh` calls the protection script and
  `audit-repo-gitflow.sh` verifies it.
- Cursor root `.cursor/hooks.json` registers the hook with `failClosed: true`.
- `shared/references/policies/policies.yml` (+ schema) declares the
  long-lived branch policy.
- Docs: `branching-strategy.md`, `gitflow-trunk.md`, `worktree-discipline.md`.

## Capabilities

### New Capabilities

- `long-lived-branch-protection`: fail-closed client hook plus server-side
  ruleset/protection for `main` and `dev`, distributed through the bootstrap.

### Modified Capabilities

- None. The existing `delete_branch_on_merge=true` policy stays: it is correct
  for feature heads and the guardrail makes it safe for long-lived ones.

## Non-goals

- Do not change `delete_branch_on_merge` (it stays `true`).
- Do not mutate remote repositories from this change: the script is written and
  dogfooded against a dry run; running it against a real repo is an operator
  action.
- Do not replace existing rulesets or required-check configuration.
- Do not add a GitHub App or external dependency.

## Success Criteria

- `bash toolkits/make-no-mistakes-toolkit/hooks/deny-delete-main-dev/tests/test-detect.sh`
  passes, including: exact ref matching (`feature-main-x` is allowed), pipe and
  subshell forms are denied, `--mirror`/`--all` and force refspecs are denied,
  `gh pr merge` with head `main`/`dev` is denied, unparsable input fails closed.
- `protect-long-lived-branches.sh --dry-run` prints the planned API calls and
  makes none.
- `audit-repo-gitflow.sh` reports the protection state.
