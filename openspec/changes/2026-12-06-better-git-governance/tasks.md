# Tasks — Better profile Git governance discipline

## T1 — Add the merge discipline section

- [ ] Add a "Merge discipline" section to `shared/bootstrap/agents/better.md`:
      PR merge = merge commit (`--merge`); never `--rebase`/`--squash`; local
      rebase only for updating; HITL Yes/No before every merge; trunk→release
      integration requires explicit authorization and is never left pending.
- [ ] Reference **GGT** / **MPH** / **NSQ** instead of duplicating them.

## T2 — Add patch-equivalence merged-branch detection

- [ ] Add a section stating: detect a merged branch with
      `git cherry <base> <branch>` (no `+` = content already in base); do not
      use `git merge-base --is-ancestor` (squash/rebase rewrite hashes).

## T3 — Add clean working tree + worktree-only discipline

- [ ] Add a section: main working tree always on trunk and clean; all new work
      in `.agents/worktrees/<slug>`; pre-push guard rejects pushes with
      uncommitted changes (`git status --porcelain`).
- [ ] Align with **WTD** and **BrS** references.

## T4 — Reference engineering standards

- [ ] Ensure the new sections reference existing standards
      (`branching-strategy.md`, `worktree-discipline.md`,
      `qa-traceability-four-layers.md`, `no-squash-merge.md`,
      `gitflow-trunk.md`, `main-protections-hitl.md`) without duplicating
      their full text.

## T5 — Verify

- [ ] `openspec validate 2026-12-06-better-git-governance` passes.
- [ ] `git diff` shows only `shared/bootstrap/agents/better.md` + the OpenSpec
      change files.
- [ ] No consumer-repo names appear in the edited `better.md`.
