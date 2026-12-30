# Tasks

## 1. Fail-closed hook `deny-delete-main-dev`

- [x] 1.1 `shared/hooks/deny-delete-main-dev/detect.py` with token-based
      parsing: statement split (`;`, `&&`, `||`, `|`, `|&`, newlines, `$(...)`
      bodies), `git push` refspec resolution (`--delete`, `-d`, `:dst`, `+dst`,
      `--mirror`, `--all`, `--prune`), `gh api` DELETE on
      `git/refs/heads/(main|dev)`, `gh pr merge` head check, fail-closed on
      unparsable input.
- [x] 1.2 Adapters: `cursor-before-shell.sh` (JSON permission) and
      `claude-pre-bash.sh` (exit 2). OpenCode adapter is a documented follow-up
      (the server-side ruleset already covers it).
- [x] 1.3 `tests/test-detect.sh` covering the spec scenarios: exact refs only,
      delete form, piped form, force refspec, mirror/prune, gh pr merge head,
      head-query failure, invalid JSON, executor payloads. 32/32.
- [x] 1.4 `README.md` with the harness table and the SSOT pointers.

## 2. Server-side protection

- [x] 2.1 `shared/bootstrap/scripts/protect-long-lived-branches.sh`:
      `REPO`/`LONG_LIVED_BRANCHES` configurable, ruleset upsert by name with
      `bypass_actors: []`, non-destructive classic protection (read first,
      preserve checks/reviews/restrictions), `mktemp -d` + trap, `--dry-run`.
- [x] 2.2 Wired into `shared/bootstrap/scripts/provision-dev-branch.sh`
      (warning, not fatal, when the caller lacks admin).
- [x] 2.3 PASS/FAIL checks added to `shared/bootstrap/scripts/audit-repo-gitflow.sh`.

## 3. Harness wiring

- [x] 3.1 Registered in `.cursor/hooks.json` (root) with `failClosed: true`
      via `.cursor/hooks/deny-delete-main-dev-before-shell.sh`.
- [x] 3.2 Registered in `.claude/settings.json` `PreToolUse` (matcher `Bash`)
      via `.claude/hooks/pre-bash-deny-delete-main-dev.sh`.

## 4. Policy and docs

- [x] 4.1 `shared/references/policies/policies.yml` + `policies.schema.json`:
      `long_lived_branches` (branches, protect_against_deletion, never_pr_head,
      enforced_by).
- [x] 4.2 `shared/references/engineering-standards/branching-strategy.md`:
      never open/merge a PR whose head is `main`/`dev`; never delete them.
- [ ] 4.3 Notes in `gitflow-trunk.md` and `worktree-discipline.md`:
      deferred; branching-strategy.md is the SSOT for the rule.

## 5. Verification

- [x] 5.1 `bash shared/hooks/deny-delete-main-dev/tests/test-detect.sh` → 32/32;
      the vendored copy under `toolkits/make-no-mistakes-toolkit` also 32/32.
- [x] 5.2 `bash shared/bootstrap/scripts/protect-long-lived-branches.sh --dry-run`
      against chimeranext/better-toolkits (prints planned calls, mutates nothing).
- [x] 5.3 `bash shared/bootstrap/scripts/audit-repo-gitflow.sh --repo chimeranext/better-toolkits`
      reports the new PASS/FAIL lines (currently FAIL until the operator applies
      the protection).
- [x] 5.4 Adapter dogfood with fake harness payloads: Cursor deny/allow/invalid
      JSON and Claude deny/allow/invalid all behave fail-closed.
