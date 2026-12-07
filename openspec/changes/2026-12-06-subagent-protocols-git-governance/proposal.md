# Proposal — Subagent-protocol Git governance discipline

**Change ID:** `2026-12-06-subagent-protocols-git-governance`
**Domain:** `area:meta` (toolkit protocol / governance)

## Problem

The Better profile (`shared/bootstrap/agents/better.md`, change
`2026-12-06-better-git-governance`) now records three Git governance
disciplines: merge via merge commit, patch-equivalence merged-branch detection,
and a clean main working tree with worktree-only work. The **make-no-mistakes
subagent protocols** — `subagents-opencode`, `subagents-claude`, and the
harness-agnostic `parallel-subagents` — do not yet carry these rules. Agents
following those protocols therefore lack the same guardrails when they stage,
merge, or push delegated work.

## Proposed change

Add a **Git governance (mandatory)** section to each of the three MNM protocol
files, mirroring the Better-profile disciplines in the protocol's tone:

1. **Merge discipline** — merge with a merge commit (`--merge`), never
   `--rebase`/`--squash`; local rebase only to update a branch; HITL Yes/No
   before every merge; trunk→release integration requires explicit authorization
   and is never left pending.
2. **Patch-equivalence merged-branch detection** — use `git cherry <base>
   <branch>`; no `+` line means content is already in base. Do not use ancestry
   (`git merge-base --is-ancestor`).
3. **Clean working tree + worktree-only** — main working tree stays on trunk and
   clean; all new work lives in `.agents/worktrees/<slug>`; pre-push guard
   rejects pushes with uncommitted changes (`git status --porcelain`).

The `parallel-subagents` protocol is the harness-agnostic home (Cursor and other
generic agents); it carries the full discipline plus a pointer to the
per-harness entry points. The `commands/parallel-subagents.md` shim needs no
change (it points to the protocol).

These reference the existing engineering standards (NSQ, GGT, MPH, BrS, WTD)
instead of duplicating them.

## Success criteria (verifiable)

- `openspec validate 2026-12-06-subagent-protocols-git-governance` passes.
- The three disciplines are present in `subagents-opencode/protocol.md`,
  `subagents-claude/protocol.md`, and `parallel-subagents/protocol.md`.
- Cursor / generic agents are covered via the `parallel-subagents` protocol; no
  new "subagents-cursor" skill is invented.
- No duplication of the parity/HITL rules already present in the protocols.

## Non-goals

- Changing the engineering-standards doctrine files (they exist and are
  referenced, not rewritten).
- Changing `shared/bootstrap/agents/better.md` (that is the scope of the
  existing `2026-12-06-better-git-governance` change).
- Adding a new "subagents-cursor" skill.
