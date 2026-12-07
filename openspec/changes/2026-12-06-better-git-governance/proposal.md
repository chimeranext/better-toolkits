# Proposal — Better profile Git governance discipline

**Change ID:** `2026-12-06-better-git-governance`
**Domain:** `area:meta` (shared bootstrap / governance)

## Problem

A consumer repo recently had to correct several Git governance practices: PRs
were merged with `--rebase`/`--squash`, merged branches were detected with
`git merge-base --is-ancestor` (which produced false positives after squash /
rebase rewrote hashes), and work was allowed to accumulate on a dirty main
working tree. These lessons are generic and must be baked into the **Better**
agent profile so every repo that consumes the profile inherits them.

## Proposed change

Refine `shared/bootstrap/agents/better.md` with three disciplines, written in
an agnostic tone (no consumer-repo names; `dev`/`main` used only as examples):

1. **Merge discipline** — PR merges use a merge commit (`--merge`), never
   `--rebase` or `--squash`. A local rebase is allowed only to update a branch.
   HITL: explicit human OK before every merge; trunk→release integration
   requires explicit authorization and is never left pending.
2. **Patch-equivalence merged-branch detection** — detect a merged branch with
   `git cherry <base> <branch>`, not ancestry.
3. **Clean working tree + worktree-only** — the main working tree stays on the
   trunk and clean; all new work lives in `.agents/worktrees/<slug>`; a
   pre-push guard rejects pushes with uncommitted changes.

These reference the existing engineering standards (BrS, WTD, QT4L, GGT, MPH,
NSQ) instead of duplicating them.

## Success criteria (verifiable)

- `openspec validate 2026-12-06-better-git-governance` passes.
- The three disciplines are present in `better.md` as distinct sections and do
  not duplicate the existing "Draft PR discipline" or engineering-standards
  content.
- `better.md` contains no consumer-repo names and no repo-specific references.

## Non-goals

- Changing any other file in the monorepo.
- Modifying the engineering-standards doctrine files (they already exist and
  are referenced, not rewritten).
- Enforcing the pre-push guard at the tool level (that is a separate apply step;
  this change documents the discipline in the profile).
