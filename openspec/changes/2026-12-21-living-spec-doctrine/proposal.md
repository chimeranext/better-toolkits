# Proposal — living specs as the standard post-ship step

**Change:** `2026-12-21-living-spec-doctrine`
**Domain:** `area:meta`

## Why

The living-spec standard is not written down, so agents suggest archiving as a
separate step. Observed 2026-12-21:

- `openspec/project.md` lifecycle says "Archive — `/opsx-archive` after ship".
- `AGENTS.md` does not mention living specs at all.
- `shared/bootstrap/agents/better.md` does not mention the post-ship sync.

The canonical engine `opsx-sync-apply.sh` already updates `openspec/specs/` and
moves the change to the archive in one step (`openspec archive --yes`). The
doctrine must name that engine, not a manual archive.

## What we will build

1. `AGENTS.md`: a new "OpenSpec living specs (mandatory)" section with the
   engine command, the no-separate-archive rule, and the commit/push rule.
2. `openspec/project.md`: step 4 becomes "Sync living specs"; the archive move
   is described as its consequence.
3. `shared/bootstrap/agents/better.md` (synced to the deployed harness copies):
   pipeline step 5 with the same rule.

## Success criteria

- [ ] The three docs name `opsx-sync-apply` as the post-ship step.
- [ ] No doc suggests archiving as a separate manual step.
- [ ] A grep for "Archive after ship" returns nothing.

## Out of scope

- The engine behavior itself: it already syncs and archives.
- Backlog of old unarchived changes: handled separately with
  `/sweep-pending-opsx`.
