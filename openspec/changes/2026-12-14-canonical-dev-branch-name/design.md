# Design

## Decision

Use `dev` as the canonical integration branch name everywhere in machine
and normative text. Keep develop only as a one-time gloss on first mention
in the GGT purpose section so new readers map the role to the familiar word.

## Compatibility

- The audit script accepts both `--require-dev` and `--require-develop`.
- PRDS integration-base detection accepts `dev` and keeps older synonyms.
- Historical records (archived changes, past PR text) are not rewritten.

## Merge method decision

PR merges always land with `--merge`, into `dev` and into `main`. Evidence:
this monorepo's own merge discipline already mandates `--merge`, and
rebase/force updates repeatedly dismissed approvals during the stacked-PR
cleanup while merge commits preserved them. Local rebase remains the
branch-update operation only.

## Enforcement hooks

Port the versioned git hooks (trunk/merged-branch/main-worktree guards plus
post-merge/post-checkout reminders) into `shared/hooks/git/githooks/` with
their sandbox test suite. Activation stays per-clone opt-in via
`core.hooksPath`; the existing pre-commit framework is not replaced.

## Verification

- Run the GGT audit against this repository with `--require-dev` and with
  the legacy `--require-develop` alias. Both must report ALL PASS.
- Grep the touched normative files: no standalone `develop` remains except
  the intentional gloss and compatibility aliases.
