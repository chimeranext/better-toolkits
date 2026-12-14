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

### Requirement: subagents-cursor protocol Git governance

The `subagents-cursor` protocol SHALL document the same Git governance
disciplines as the opencode and claude protocols, and SHALL note that in Cursor
the subordinate is generated with the native `/create-subagent` command. It
SHALL ship with a `SKILL.md`, a `references/subagents-cursor/protocol.md`, and a
`commands/subagents-cursor.md` shim; the toolkit `package.json` skills catalog
SHALL list `subagents-cursor`.

#### Scenario: merging delegated work

- WHEN the coordinator merges a pull request
- THEN the merge method SHALL be a merge commit (`--merge`)
- AND SHALL NOT be `--rebase` or `--squash`

#### Scenario: Cursor subordinate generation

- WHEN a Cursor agent scaffolds the subordinate
- THEN it SHALL use the native `/create-subagent` command
- AND the protocol SHALL describe the resulting subordinate

### Requirement: parallel-subagents protocol Git governance

The `parallel-subagents` protocol (harness-agnostic, covering generic agents)
SHALL document the full Git governance discipline and SHALL reference the
per-harness entry points.

#### Scenario: generic harness coverage

- WHEN a harness-agnostic agent uses the parallel-subagents protocol
- THEN it SHALL find the Git governance discipline in the protocol
- AND SHALL reference the per-harness protocols (`subagents-opencode`,
  `subagents-claude`, `subagents-cursor`)

### Requirement: enforced worktree build-artifact symlink gate in protocols

Each subagent protocol (opencode, claude, cursor, parallel-subagents) SHALL
document that a linked worktree's `node_modules` MUST be a symlink to the shared
gitignored cache, and that the repo's pre-commit/pre-push guard (or central
guard) SHALL reject a commit/push from a worktree missing that symlink. Each repo
provides its own gate (e.g. `make symlink-build` or a `worktree-symlink-*`
script); a `ERR_MODULE_NOT_FOUND` build failure SHALL be treated as a missing
symlink, not bypassed.

#### Scenario: delegated work in a worktree without a node_modules symlink

- WHEN a protocol orchestrates work in a linked worktree whose `node_modules` is
  not a symlink to the shared cache
- THEN the guard SHALL reject the commit/push
- AND the protocol SHALL require applying the symlink gate before retrying
