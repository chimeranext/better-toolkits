# Design — Subagent-protocol Git governance discipline

## Context

The Better profile (change `2026-12-06-better-git-governance`) establishes the
canonical Git governance disciplines. The MNM subagent protocols are where that
discipline actually runs when work is delegated: each protocol orchestrates
subagents that stage, merge, and push. They must carry the same rules so a
delegating agent does not bypass the profile's guardrails.

## Decision 1 — One shared "Git governance (mandatory)" section

Add the discipline as a single section in each protocol, in the protocol's own
tone, referencing the engineering standards (NSQ, GGT, MPH, BrS, WTD) by acronym
and filename rather than reproducing their full text.

### `subagents-opencode/protocol.md`

Insert after the **Key rules** block and before the herdr orchestration divider:
the merge discipline, HITL requirement (complementing the existing "Pushes are
controller plus HITL" rule), patch-equivalence detection, and clean-tree/worktree
rules. The protocol already carries worktree isolation details, so the section
complements rather than duplicates.

### `subagents-claude/protocol.md`

Insert a parallel section, complementing the existing "Worktree isolation" and
"Verification" sections. The coordinator owns git-state mutations and applies the
same merge/HITL/patch-equivalence/clean-tree discipline.

### `parallel-subagents/protocol.md`

This is the harness-agnostic home (Cursor and other generic agents), so it
carries the full discipline plus an explicit pointer that `subagents-opencode`
and `subagents-claude` repeat the same rules. It complements the existing "Human
finishing (never auto-merge)" and "Isolation" sections — no new Cursor-specific
skill is created.

## Decision 2 — References

Reference the existing engineering standards rather than duplicating them:

- **NSQ** — `no-squash-merge.md`
- **GGT** — `gitflow-trunk.md`
- **MPH** — `main-protections-hitl.md`
- **BrS** — `branching-strategy.md`
- **WTD** — `worktree-discipline.md`

## Files touched

- `toolkits/make-no-mistakes-toolkit/references/subagents-opencode/protocol.md`
- `toolkits/make-no-mistakes-toolkit/references/subagents-claude/protocol.md`
- `toolkits/make-no-mistakes-toolkit/references/parallel-subagents/protocol.md`
- OpenSpec change files under `openspec/changes/2026-12-06-subagent-protocols-git-governance/`

## Non-goals

- No changes to `commands/parallel-subagents.md` (it is a shim that points to
  the protocol).
- No new "subagents-cursor" skill.
- No edits to `shared/bootstrap/agents/better.md` or the engineering standards.
