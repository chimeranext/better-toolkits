# Design

## Context

- `origin/HEAD` is a local symbolic ref (`refs/remotes/origin/HEAD`).
  Git sets it at `clone` and `remote add` time from the remote's default
  branch.
- It is not updated when the remote default changes.
  The owner's clone kept `origin/main` after GitHub moved to `dev`.
- Observed: `gh repo view --json defaultBranchRef` returned `dev`, while
  `git symbolic-ref refs/remotes/origin/HEAD` returned `refs/remotes/origin/main`.
- Cursor's PR creation followed the local remote head and opened PRs
  against `main`.
- GGT (`gitflow-trunk.md`) defines `dev` as the integration trunk and
  `audit-repo-gitflow.sh` checks the server-side default only.

## Goals / Non-goals

**Goals:**

- Detect a misaligned local clone deterministically.
- Repair it from the provisioning script.
- Document the rule where GGT lives.

**Non-goals:**

- Touching other developers' clones automatically.
- Changing GitHub settings.

## Decisions

### D1: The audit reports, the owner fixes

`audit-repo-gitflow.sh` gains one check: when the current directory is a
clone whose `origin` matches `--repo`, compare
`git symbolic-ref --short refs/remotes/origin/HEAD` with
`origin/$DEFAULT`. On mismatch it prints FAIL with
`run: git remote set-head origin -a`.
The check is read-only.

### D2: Provisioning refreshes the ref

`provision-dev-branch.sh` runs `git remote set-head origin -a` after the
GitHub default-branch patch. It is idempotent and network-light (one
`ls-remote`).

### D3: The standard states the rule

`gitflow-trunk.md` gets a "Local clones" section: `origin/HEAD` does not
follow the default, so refresh it after any change.

## Risks

- An audit run outside a clone of the target repo cannot check the ref.
  It prints INFO with the observed origin instead of failing.
- `set-head` needs network access to the remote.
  Provisioning already requires `gh` and network.

## Multi-harness impact

- Harness-agnostic: the ref is a property of the git clone, not of any
  harness. Cursor, OpenCode, Claude Code, and Pi all read the same clone.
