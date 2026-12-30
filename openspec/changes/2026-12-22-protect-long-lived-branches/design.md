# Design

## Context

`delete_branch_on_merge=true` is set on every consumer by the bootstrap. That
setting is useful (feature heads disappear after merge), but it also deletes a
PR head that happens to be `main` or `dev`. On 2026-12-22 this deleted
`origin/main` of vainilla-engine. The guardrail must therefore be:

1. **Fail-closed on the client**: deny the command before the API call.
2. **Independent on the server**: a ruleset with no bypass actors, so even an
   admin, the UI, or an API script cannot delete the branches.

## Decisions

### One parser, thin adapters

`detect.py` owns all matching. Adapters only translate harness I/O:

| Harness | Adapter | Contract |
|---|---|---|
| Cursor | `adapters/cursor-before-shell.sh` | stdin JSON, stdout `{"permission":"allow|deny",...}` |
| Claude Code | `adapters/claude-pre-bash.sh` | stdin JSON, exit 2 + stderr to deny |
| OpenCode | `adapters/opencode-plugin.ts` | `tool.execute.before` for the shell tool |

The same split exists today for `no-squash`, so consumers already know it.

### Token-based matching, not regex over the whole statement

The naive matcher `\b(main|dev)\b` blocks deleting `feature-main-cleanup`. The
parser instead:

- Splits the command on `;`, `&&`, `||`, `|`, `|&`, newlines, and extracts
  `$(...)` subshell bodies, so a piped form is inspected like a plain one.
- Parses `git push` argv: global flags, then the refspec list. A refspec
  `src:dst`, `:dst`, `--delete dst`, `+dst`, `--mirror`, `--all` resolves to the
  exact destination ref names; only then is `main`/`dev` (or
  `refs/heads/main`) compared.
- Force refspecs (`+main`) and refspecs without a source (`:main`) are treated
  as destructive for the destination.

### `gh` forms

- `gh api .../git/refs/heads/(main|dev)` with any DELETE method spelling
  (`-X DELETE`, `--method DELETE`, `-XDELETE`, bare `DELETE` token) is denied.
- `gh pr merge N`: query the head with `gh pr view N --json headRefName`. If the
  head is `main`/`dev`, deny (the merge would delete it). If the query fails,
  deny (fail-closed).

### Ambiguity means deny

When the parser cannot decide (unparsable JSON payload, unknown quoting,
`eval`, `xargs` feeding git, `sh -c "..."`), the hook denies. False positives
are acceptable; a missed deletion is not.

### Non-destructive server script

`protect-long-lived-branches.sh`:

- `REPO` defaults to the current remote; `LONG_LIVED_BRANCHES` defaults to
  `main dev`.
- Ruleset upsert by name (`Never delete main or dev`) with
  `bypass_actors: []`, `deletion` and `non_fast_forward`. It never touches the
  other rulesets.
- Classic protection: it **reads the current protection first** and preserves
  `required_status_checks`, `required_pull_request_reviews` and `restrictions`;
  it only forces `enforce_admins=true`, `allow_deletions=false`,
  `allow_force_pushes=false`. When no protection exists it creates the minimal
  body. The previous PR draft PUT a full body with `null` reviews/checks, which
  would have erased existing requirements.
- Temporary output goes to `mktemp -d` with a `trap` cleanup, not fixed
  `/tmp` paths.
- `--dry-run` prints the planned calls and performs none.

### Audit, don't assume

`audit-repo-gitflow.sh` gains a check that reads the ruleset and the classic
protection and reports PASS/FAIL per branch, so a silently removed protection
is visible.

## Risks

- GitHub API shape for rulesets changes over time; the script fails loudly when
  a field is rejected instead of ignoring it.
- The hook cannot see commands run outside the harness; the server-side ruleset
  is the real guarantee and the hook is early prevention.

## Verification

- `tests/test-detect.sh` with BDD-style cases for each form above.
- `--dry-run` of the script against this repo.
- A real deletion attempt is documented as an operator check, not run by CI.
