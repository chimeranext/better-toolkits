# Spec — Subagent-protocol Git governance discipline

## ADDED Requirements

### Requirement: subagents-opencode protocol Git governance

The `subagents-opencode` protocol SHALL document Git governance: merge with a
merge commit (`--merge`), never `--rebase` or `--squash`; HITL Yes/No before
every merge; trunk→release explicit authorization, never left pending;
patch-equivalence merged detection (`git cherry`), not ancestry; clean main
working tree and worktree-only work with a pre-push guard.

#### Scenario: merging delegated work

- WHEN the controller merges a pull request
- THEN the merge method SHALL be a merge commit (`--merge`)
- AND SHALL NOT be `--rebase` or `--squash`

#### Scenario: detecting a merged branch

- WHEN the controller checks whether a branch is merged
- THEN it SHALL use `git cherry <base> <branch>`
- AND SHALL NOT use `git merge-base --is-ancestor`

### Requirement: subagents-claude protocol Git governance

The `subagents-claude` protocol SHALL document the same Git governance
disciplines as the opencode protocol.

#### Scenario: merging delegated work

- WHEN the coordinator merges a pull request
- THEN the merge method SHALL be a merge commit (`--merge`)
- AND SHALL NOT be `--rebase` or `--squash`

#### Scenario: clean working tree

- WHEN the coordinator starts new work
- THEN it SHALL work in `.agents/worktrees/<slug>`
- AND the main working tree SHALL remain clean on the trunk

### Requirement: parallel-subagents protocol Git governance

The `parallel-subagents` protocol (harness-agnostic, covering Cursor and generic
agents) SHALL document the full Git governance discipline and SHALL reference
the per-harness entry points.

#### Scenario: Cursor / generic harness coverage

- WHEN a harness-agnostic agent uses the parallel-subagents protocol
- THEN it SHALL find the Git governance discipline in the protocol
- AND SHALL NOT require a new Cursor-specific subagent skill
