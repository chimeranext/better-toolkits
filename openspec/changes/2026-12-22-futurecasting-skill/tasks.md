# Tasks: futurecasting skill

## 1. Draft the skill

- [x] 1.1 Read the reachable sources and record the results in `SOURCES.md`.
- [x] 1.2 Create `shared/skills/futurecasting/SKILL.md` (thin shim).
- [x] 1.3 Create `shared/references/futurecasting/protocol.md` with the seven steps, the output template, and a worked mini example.

## 2. OpenSpec change

- [x] 2.1 Write `proposal.md`.
- [x] 2.2 Write `tasks.md`.
- [x] 2.3 Write the spec delta `specs/shared/spec.md` (ADDED requirement with Given/When/Then scenarios).

## 3. Review and validation

- [x] 3.1 Controller review of the protocol and the spec delta (shim slimmed to SSS; relative protocol path fixed).
- [x] 3.2 Run `openspec validate 2026-12-22-futurecasting-skill` in the target repo.
- [ ] 3.3 Push to the draft PR; checks green before marking ready (merge only with HITL).
- [ ] 3.4 Sync the living specs after the merge (`opsx-sync-apply --change 2026-12-22-futurecasting-skill`).
