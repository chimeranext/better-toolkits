# Design — Better profile Git governance discipline

## Context

The Better profile (`shared/bootstrap/agents/better.md`) is the generic,
verification-first agent profile consumed across harnesses (Cursor, Claude
Code, OpenCode). Git-governance lessons learned in a consumer repo must live
here so every consumer inherits them. The profile already records parity/HITL
in its "Draft PR discipline" section and indexes the engineering standards; the
new disciplines integrate with that structure rather than introducing new
concepts.

## Decision 1 — Merge discipline

The PR merge is a merge commit. Add a "Merge discipline" section stating:

- The merge of a pull request uses `--merge` (merge commit).
- `--rebase` and `--squash` are never used as the PR merge method.
- A local rebase (`git pull --rebase`, or rebasing the feature branch onto its
  base) is allowed **only to update a branch**; it does not change how the PR
  is merged.
- HITL: an explicit human OK (plan + Yes/No question) is required before every
  merge; never auto-merge.
- Trunk→release integration (e.g. `dev` → `main`) requires explicit
  authorization and is never left pending as an open task.

This references **GGT** / **MPH** / **NSQ** (merge method by flow) and extends
the existing "Land only through an approved PR (HITL)" rule.

## Decision 2 — Patch-equivalence merged-branch detection

Add a section on detecting a merged branch:

- Do not use ancestry (`git merge-base --is-ancestor`): squash/rebase rewrite
  hashes, producing false positives.
- Use `git cherry <base> <branch>`: if there is no `+` line, the content is
  already in base.

## Decision 3 — Clean working tree + worktree-only

Add a section on working-tree hygiene:

- The main working tree always stays on the trunk and clean (no uncommitted
  changes).
- All new work lives in a dedicated `.agents/worktrees/<slug>` (1 issue =
  1 OpenSpec = 1 branch = 1 PR).
- Pre-push guard: reject a push when `git status --porcelain` shows uncommitted
  changes.

This aligns with **WTD** (worktree discipline) and **BrS** (branching) and
should be placed near the existing worktree/symlink guidance.

## Decision 4 — Enforce the worktree build-artifact symlink gate

A consumer-repo finding: the BGI/WTD symlink rule must be **enforcement
obligatorio** (mandatory), not a suggestion. The "Build-artifact symlink (BGI/WTD
recurrence guard)" section is rewritten so:

- In a linked worktree, `node_modules` MUST be a symlink to the shared gitignored
  cache; the repo's pre-commit/pre-push guard (or central guard) SHALL reject a
  commit/push from a worktree missing that symlink.
- The text stays consumer-agnostic: no consumer-repo script path; each repo
  provides its own mechanism (e.g. `make symlink-build` or a
  `worktree-symlink-*` script), cited only as a generic example.
- `ERR_MODULE_NOT_FOUND` remains the symptom of a missing symlink (Jidoka stop,
  never bypass).

This keeps the enforcement at the repo's hooks (per repo) while the profile
documents the mandatory discipline.

## Files touched

- `shared/bootstrap/agents/better.md` — add/refine the three sections.

## Multi-harness adapter impacts

The profile is harness-agnostic (mode: all). The new sections are prose
discipline that apply identically in Cursor, Claude Code, and OpenCode; no
harness-specific hooks are introduced by this change (the pre-push guard is
documented as a discipline, enforced by each repo's hooks).
