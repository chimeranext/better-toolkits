# Tasks

## 1. OpenSpec change (this folder)

- [x] 1.1 Write `proposal.md` with change ID, capabilities, non-goals, and success criteria
- [x] 1.2 Write `design.md` with context, goals, decisions D1–D6, and risks
- [x] 1.3 Write delta spec `specs/pcbcraft-eda-ops/spec.md` with SHALL requirements and scenarios

## 2. Skills and protocols

- [x] 2.1 Write `references/pcbcraft-design-board/protocol.md` covering session choice, discovery discipline, board setup, footprint assignment, reviewed sync, placement, routing, ERC/DRC, and KiCad import, with upstream path citations
- [x] 2.2 Write `skills/pcbcraft-design-board/SKILL.md` as a thin SSS shim with trigger description and protocol link
- [x] 2.3 Write `references/pcbcraft-export-manufacturing/protocol.md` covering preconditions, fabrication export, connectivity verification, BOM and placement, variants and profiles, assembly drawing, and capability check, with upstream path citations
- [x] 2.4 Write `skills/pcbcraft-export-manufacturing/SKILL.md` as a thin SSS shim with trigger description and protocol link
- [x] 2.5 Confirm no `pcbcraft-gpl` content, no vendored upstream code, and no executed-binary claim in either protocol

## 3. Verify

- [x] 3.1 Run `.github/scripts/check-sss-shims.py` and confirm no new violation for the two skills
- [x] 3.2 Run `.github/scripts/check-skills-catalog.py` and confirm drift limited to the two new names (controller integration pending)
- [x] 3.3 Validate every commit message with `shared/references/asd-ste100/scripts/prose_gate.py commit-msg`
- [x] 3.4 Write `evidence/evidence-pcbcraft-eda.md` with files, commands with results, pending items, and uncertainties

## 4. Controller integration (outside this change scope)

- [ ] 4.1 List `pcbcraft-design-board` and `pcbcraft-export-manufacturing` in `toolkits/schematics-pcb-design-toolkit/package.json` skills catalog and bump versions per `AGENTS.md` (toolkit `package.json`, toolkit `plugin.json` when present, root `marketplace.json`)
- [ ] 4.2 Re-run the catalog gate and the pre-push marketplace check on the integrated tree

## 5. Binary smoke (pending, needs a `pcbcraft-cli` install or build)

- [ ] 5.1 Build or install `pcbcraft-cli`, then run read-only discovery in a headless session (`list_commands`, `inspect_project`) against a bundled example project
- [ ] 5.2 Record the smoke results in the evidence file and drop the pending declaration from both protocols
