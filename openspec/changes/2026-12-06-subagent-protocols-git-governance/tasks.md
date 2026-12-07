# Tasks — Subagent-protocol Git governance discipline

## T1 — Add Git governance to subagents-opencode protocol

- [x] Add a **Git governance (mandatory)** section to
      `toolkits/make-no-mistakes-toolkit/references/subagents-opencode/protocol.md`
      after the Key rules block: merge commit (`--merge`), never
      `--rebase`/`--squash`; local rebase only to update; HITL Yes/No before
      every merge; trunk→release explicit authorization, never left pending;
      patch-equivalence detection (`git cherry`), not ancestry; clean main
      working tree + `.agents/worktrees/<slug>` + pre-push guard
      (`git status --porcelain`).
- [x] Reference **NSQ** / **GGT** / **MPH** / **BrS** / **WTD** without
      duplicating them.

## T2 — Add Git governance to subagents-claude protocol

- [x] Add a **Git governance (mandatory)** section to
      `toolkits/make-no-mistakes-toolkit/references/subagents-claude/protocol.md`
      with the same disciplines, complementing the existing Worktree isolation
      and Verification sections.
- [x] Reference the same engineering standards.

## T3 — Add Git governance to parallel-subagents protocol

- [x] Add a **Git governance (mandatory)** section to
      `toolkits/make-no-mistakes-toolkit/references/parallel-subagents/protocol.md`
      carrying the full discipline, plus a pointer that the per-harness
      protocols repeat it. This is the harness-agnostic home covering generic
      agents.
- [x] Do not invent a new `subagents-cursor` skill.

## T4 — Add subagents-cursor protocol + skill + shim

- [x] Create `toolkits/make-no-mistakes-toolkit/skills/subagents-cursor/SKILL.md`
      (frontmatter + reference to the protocol; Cursor note on the native
      `/create-subagent` command).
- [x] Create `toolkits/make-no-mistakes-toolkit/references/subagents-cursor/protocol.md`
      with the same Git governance discipline as the opencode/claude protocols.
- [x] Create `toolkits/make-no-mistakes-toolkit/commands/subagents-cursor.md`
      shim pointing to the protocol.
- [x] Add `subagents-cursor` to the `make-no-mistakes-toolkit` `package.json`
      skills catalog.

## T5 — Reference engineering standards

- [x] Ensure all sections reference
      `shared/references/engineering-standards/` (no-squash-merge.md,
      gitflow-trunk.md, main-protections-hitl.md, branching-strategy.md,
      worktree-discipline.md) without duplicating their full text.

## T6 — Enforce the worktree build-artifact symlink gate in protocols

- [ ] In each "Git governance (mandatory)" section (opencode, claude, parallel)
      add the **enforced** worktree build-artifact symlink rule: a linked
      worktree's `node_modules` MUST be a symlink to the shared gitignored cache,
      and the repo's pre-commit/pre-push guard SHALL reject a commit/push from a
      worktree missing that symlink.
- [ ] Keep it consumer-agnostic (each repo provides its own gate, e.g.
      `make symlink-build` or a `worktree-symlink-*` script); keep
      `ERR_MODULE_NOT_FOUND` as the symptom of a missing symlink.
- [ ] Reference **BGI** (`build-artifacts-gitignore.md`) and **WTD**
      (`worktree-discipline.md`) in the sections and the references line.

## T7 — Verify

- [x] `openspec validate 2026-12-06-subagent-protocols-git-governance` passes.
- [x] The three disciplines are present in the opencode, claude, cursor, and
      parallel-subagents protocol files.
- [x] `git diff` shows only the protocol/skill files + the OpenSpec change
      files.
- [x] No duplication of parity/HITL rules already present in the protocols.
