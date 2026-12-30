# Design — hook sources, drift, and one installer

## Observed state (2026-12-21, root checkout)

| Path | Content |
| --- | --- |
| `.git/hooks/pre-commit` | pre-commit framework shim (generated id `138fd403...`) |
| `.git/hooks/pre-push` | same framework shim, `--hook-type=pre-push` |
| `.git/hooks/pre-push.legacy` | previous chain, unread |
| `.git/hooks/post-commit` | extra hook, unread |
| `git config core.hooksPath` | unset |
| `shared/hooks/git/githooks/` | canonical `pre-push`, `pre-commit`, `check-evidence-location.sh` |

## Root cause (hypothesis, to verify in apply)

Hooks were installed at different times by different mechanisms (manual
copies, the framework's `pre-commit install`, and a legacy chain kept as
a backup) with no single owner. The framework owns `pre-commit` by
design; the canonical `pre-push` chain was displaced and preserved only
as `.legacy`. Nothing records which checks the legacy chain adds.

## Countermeasures

1. **Declare the path.** `install-git-hooks.sh` is the only documented
   way. It sets `core.hooksPath` (or installs into `.git/hooks`) once,
   and is idempotent.
2. **Make parity observable.** A check enumerates the canonical checks
   (from `shared/hooks/git/githooks/` and the framework config) and
   greps the active chain for each. Missing → exit non-zero with the
   list.
3. **Resolve the backup.** Diff `pre-push.legacy` against the active
   chain check by check. Remove it only when every check is covered.
4. **No second mechanism.** Docs point to the installer; any old snippet
   is deleted.

## Alternatives rejected

- Keep the status quo and document it: the parity question stays
  unanswerable and the legacy backup rots.
- Force `core.hooksPath` to a repo `.githooks/`: the directory does not
  exist, and the framework's generated shims would stop running.
- Copy canonical hooks over the framework shims: loses the framework
  integration for `pre-commit`.

## Verification plan

- Run the installer twice: second run makes no change (idempotence).
- Run the parity check on a checkout with one hook removed: it fails
  naming that hook.
- Compare `pre-push.legacy` checks against the active chain and record
  the result in the PR.
