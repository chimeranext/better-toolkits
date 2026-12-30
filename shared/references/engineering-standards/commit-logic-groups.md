# CLG — Commit Logic Groups (doctrine)

> Policy and doctrine SSOT for **how to group intermediate commits**. It
> complements Conventional Commits (message format, see
> `branching-strategy.md`). This doctrine governs **semantic grouping**.

## Doctrine

1. **One commit = one logical change.** Each commit groups changes with a
   single semantics (one feature, one fix, one doc, one refactor, one lint
   pass, one standard). Never mix unrelated changes in one commit.
2. **Logical groups, not “everything together”.** Separate intermediate
   commits by purpose. Each commit stays independently reviewable and
   auditable from outside (for example in the draft PR).
3. **Preserve intermediate traceability.** Each commit stands on its own. Do
   not pile up disparate changes that only make sense together.
4. **The branch/PR shows the groups.** The draft PR shows commits grouped by
   semantics. It never shows one giant commit with everything. It never
   shows shuffled commits either.
5. **Between intermediate commits: `/opsx-sync` is mandatory.** If the branch
   carries OpenSpec changes (`openspec/changes/<change>/specs/**`), run
   `/opsx-sync` between logical commits. Propagate the delta specs to the
   main specs before the next commit. Do not pile up unsynced commits. The
   sync is part of the group.

## Rationale (why)

- A logical commit makes **review** easier (approve or reject each piece).
  It also helps **bisect** and external **audit** (each change traces back).
- “Everything together” commits hide intent. They make it impossible to
  revert a single decision.

## Application

- **Agents** (Claude/OpenCode/Cursor): during implementation, commit per
  semantic group. Run `/opsx-sync` between commits when OpenSpecs are
  involved. Push to the draft PR.
- **`/disk-cleanup` / scripts**: separate fixes by standard.
- **CI/audits**: the PR diff must show logical groups.

## References

- Message format: **Conventional Commits** (`branching-strategy.md` §Commits).
- Draft PR discipline: `/opsx-sync` and `implement/branch-and-worktree.md`.
