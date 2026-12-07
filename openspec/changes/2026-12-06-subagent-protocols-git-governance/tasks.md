# Tasks — Subagent-protocol Git governance discipline

## T1 — Add Git governance to subagents-opencode protocol

- [ ] Add a **Git governance (mandatory)** section to
      `toolkits/make-no-mistakes-toolkit/references/subagents-opencode/protocol.md`
      after the Key rules block: merge commit (`--merge`), never
      `--rebase`/`--squash`; local rebase only to update; HITL Yes/No before
      every merge; trunk→release explicit authorization, never left pending;
      patch-equivalence detection (`git cherry`), not ancestry; clean main
      working tree + `.agents/worktrees/<slug>` + pre-push guard
      (`git status --porcelain`).
- [ ] Reference **NSQ** / **GGT** / **MPH** / **BrS** / **WTD** without
      duplicating them.

## T2 — Add Git governance to subagents-claude protocol

- [ ] Add a **Git governance (mandatory)** section to
      `toolkits/make-no-mistakes-toolkit/references/subagents-claude/protocol.md`
      with the same disciplines, complementing the existing Worktree isolation
      and Verification sections.
- [ ] Reference the same engineering standards.

## T3 — Add Git governance to parallel-subagents protocol

- [ ] Add a **Git governance (mandatory)** section to
      `toolkits/make-no-mistakes-toolkit/references/parallel-subagents/protocol.md`
      carrying the full discipline, plus a pointer that the per-harness
      protocols repeat it. This is the harness-agnostic home covering Cursor and
      generic agents.
- [ ] Do not invent a new `subagents-cursor` skill.

## T4 — Reference engineering standards

- [ ] Ensure all three sections reference
      `shared/references/engineering-standards/` (no-squash-merge.md,
      gitflow-trunk.md, main-protections-hitl.md, branching-strategy.md,
      worktree-discipline.md) without duplicating their full text.

## T5 — Verify

- [ ] `openspec validate 2026-12-06-subagent-protocols-git-governance` passes.
- [ ] The three disciplines are present in all three protocol files.
- [ ] `git diff` shows only the three protocol files + the OpenSpec change
      files.
- [ ] No duplication of parity/HITL rules already present in the protocols.
