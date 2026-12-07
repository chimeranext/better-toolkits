# Spec — Better profile Git governance discipline

## ADDED Requirements

### Requirement: PR merge uses a merge commit

The Better profile SHALL merge pull requests with a merge commit (`--merge`).

#### Scenario: merging a feature pull request

- WHEN a pull request is ready to merge
- THEN the merge method is a merge commit (`--merge`)
- AND the merge method is never `--rebase` or `--squash`

### Requirement: local rebase is for updating only

The Better profile SHALL allow a local rebase (`git pull --rebase`, or
rebasing the feature branch onto its base) only to update a branch, and SHALL
NOT allow it to change the merge method of a pull request.

#### Scenario: updating a feature branch

- WHEN the profile rebases a feature branch onto its base
- THEN it may do so locally to update the branch
- AND the pull request is still merged with a merge commit

### Requirement: HITL before every merge

The Better profile SHALL require an explicit human OK (plan + Yes/No
question) before every merge, and SHALL NOT auto-merge.

#### Scenario: merging without human approval

- WHEN the profile is about to merge a pull request
- THEN it SHALL present the merge plan and ask a Yes/No question
- AND it SHALL NOT proceed without an explicit human OK

### Requirement: trunk-to-release integration authorization

The Better profile SHALL require explicit authorization for a
trunk→release integration (e.g. `dev` → `main`), and SHALL NOT leave it
pending as an open task.

#### Scenario: integrating trunk into release

- WHEN the profile is asked to integrate `dev` into `main`
- THEN it SHALL require explicit human authorization
- AND it SHALL NOT leave the integration pending without authorization

### Requirement: patch-equivalence merged detection

The Better profile SHALL detect a merged branch with patch-equivalence
(`git cherry <base> <branch>`), and SHALL NOT use ancestry
(`git merge-base --is-ancestor`) for that determination.

#### Scenario: detecting a branch merged via squash or rebase

- WHEN a branch was integrated via squash or rebase
- THEN an ancestry check may produce a false positive
- AND `git cherry` with no `+` line confirms the content is already in base

### Requirement: clean main working tree and worktree-only work

The Better profile SHALL keep the main working tree on the trunk and clean,
and SHALL do all new work in a dedicated `.agents/worktrees/<slug>`.

#### Scenario: starting new work

- WHEN the profile starts new work
- THEN it SHALL create a dedicated worktree at `.agents/worktrees/<slug>`
- AND the main working tree SHALL remain clean on the trunk

### Requirement: pre-push guard

The Better profile SHALL reject a push when `git status --porcelain` shows
uncommitted changes.

#### Scenario: pushing with uncommitted changes

- WHEN the profile attempts to push with uncommitted changes
- THEN it SHALL stop and commit or stash the changes first
- AND it SHALL NOT push while the working tree is dirty

### Requirement: enforced worktree build-artifact symlink gate

The Better profile SHALL require that in a linked worktree, `node_modules` is a
symlink to the shared gitignored cache, and SHALL reject a commit or push from a
worktree missing that symlink. The rejection is enforced by the repo's
pre-commit/pre-push guard (or central guard); each repo provides its own gate
(e.g. `make symlink-build` or a `worktree-symlink-*` script), invoked before the
first install/build.

#### Scenario: committing from a worktree without a node_modules symlink

- WHEN the profile attempts to commit or push from a linked worktree whose
  `node_modules` is not a symlink to the shared cache
- THEN the pre-commit/pre-push guard SHALL reject the commit/push
- AND the profile SHALL apply the symlink gate before retrying
- AND a `ERR_MODULE_NOT_FOUND` build failure SHALL be treated as the symlink not
  being applied, not bypassed
