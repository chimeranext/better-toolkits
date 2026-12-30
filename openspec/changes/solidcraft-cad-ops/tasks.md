# Tasks: solidcraft-cad-ops

## 1. OpenSpec change scaffold

- [x] 1.1 Write `openspec/changes/solidcraft-cad-ops/proposal.md`
- [x] 1.2 Write `openspec/changes/solidcraft-cad-ops/design.md` (context, goals, decisions D1–D5, risks)
- [x] 1.3 Write `openspec/changes/solidcraft-cad-ops/specs/solidcraft-cad-ops/spec.md` (delta spec)

## 2. Upstream evidence base

- [x] 2.1 Fetch `main` docs by raw GitHub URL: `docs/features.md`, `docs/mcp.md`, `docs/urdf.md`, `docs/weld-symbols.md`, `docs/weld-tool.md`, `docs/scripts.md`, `docs/building.md`, `docs/capabilities.md`, drawing status docs, book guides, and upstream `skills/` modelling, editing, checking and mechanisms files
- [x] 2.2 Confirm binary absence on the authoring machine (`solidcraft-cli` not on PATH, exit 1) and record smoke as pending, not done

## 3. Skills: model parts and export URDF

- [x] 3.1 `solidcraft-model-parts`: shim `SKILL.md` + protocol (plan as numbers, parameters, sketch and features in batches, measure and interference checks, save and export)
- [x] 3.2 `solidcraft-export-urdf`: shim `SKILL.md` + protocol (components and joints, export parameters, mesh placement, joint mapping, warnings, XML checks)

## 4. Skills: workshop plans and welding blueprints

- [x] 4.1 `cad-draft-workshop-plans`: shim `SKILL.md` + protocol (sheet setup, base and projected views, dimensions and notes, drawing check, sheet export, planned-command limits)
- [x] 4.2 `welding-read-blueprints`: shim `SKILL.md` + protocol (ISO 2553 and AWS A2.4 reading rules, size and spacing meanings, transcription table, cross-check with model welds)

## 5. Evidence and commits

- [x] 5.1 Write `openspec/changes/solidcraft-cad-ops/evidence/evidence-solidcraft-cad.md` (files, commands and results, pending smoke, uncertainties)
- [x] 5.2 Check each cited command against the fetched upstream corpus; run the STE prose gate on commit messages
- [x] 5.3 Commit in logical groups (OpenSpec, model-parts plus export-urdf skills, workshop-plans plus welding skills, evidence), staging only claimed paths, deleting this contract file (`subordinate-solidcraft-cad.md`) before the last commit, and not pushing

## 6. Out of scope for this change (controller)

- [ ] 6.1 Register the four names in `toolkits/manufacturing-robotics-toolkit/package.json` skills catalog and bump versions (marketplace SSOT rule)
- [ ] 6.2 Install `solidcraft-cli` and run the pending smoke (build the plate example, export one URDF assembly, draft one sheet, list model welds)
