# Tasks: fieldcraft-cae-ops

## 1. OpenSpec change scaffold

- [x] 1.1 Write `openspec/changes/fieldcraft-cae-ops/proposal.md`
- [x] 1.2 Write `openspec/changes/fieldcraft-cae-ops/design.md` (context, goals, decisions D1–D5, risks)
- [x] 1.3 Write `openspec/changes/fieldcraft-cae-ops/specs/fieldcraft-cae-ops/spec.md` (delta spec)

## 2. Upstream evidence base

- [x] 2.1 Fetch `develop` docs by raw GitHub URL: structural manuals (elements, materials, material-library, nonlinear-static, implicit-dynamics, explicit-dynamics, frequency, buckling, contact, heat-transfer), fluid manuals (lattice-boltzmann, finite-volume, boundary-conditions, turbulence, les, free-surface), `docs/features.md`, `docs/oracle.md`, `docs/mcp.md`, `docs/formats/*`, README, meshing recipes
- [x] 2.2 Confirm binary absence on the authoring machine (`fieldcraft` not on PATH, exit 127) and record smoke as pending, not done

## 3. Skills: mesh and FEA

- [x] 3.1 `fieldcraft-mesh-hex`: shim `SKILL.md` + protocol (hex/tet/cells/octree, seeds, size controls, mesh plan, quality gate, formats)
- [x] 3.2 `fieldcraft-solve-fea`: shim `SKILL.md` + protocol (static, nonlinear, implicit, explicit, frequency, buckling, heat, contact; materials, elements, sections)

## 4. Skills: CFD and verification

- [x] 4.1 `fieldcraft-simulate-cfd`: shim `SKILL.md` + protocol (lattice-Boltzmann D3Q19, finite-volume regions, boundary conditions, turbulence and LES wall models, free surface)
- [x] 4.2 `fieldcraft-verify-oracle`: shim `SKILL.md` + protocol (oracle case selection, tolerance discipline, known failures and pending cases)

## 5. Evidence and commits

- [x] 5.1 Write `openspec/changes/fieldcraft-cae-ops/evidence/evidence-fieldcraft-cae.md` (files, commands + results, pending smoke, uncertainties)
- [x] 5.2 Check each cited command against `docs/features.md` / manual pages; run the STE prose gate on commit messages
- [x] 5.3 Commit in logical groups (OpenSpec, mesh+FEA skills, CFD+verify skills, evidence), staging only claimed paths; delete this contract file (`subordinate-fieldcraft-cae.md`) before the last commit; do not push

## 6. Out of scope for this change (controller)

- [ ] 6.1 Register the four names in `toolkits/manufacturing-robotics-toolkit/package.json` skills catalog and bump versions (marketplace SSOT rule)
- [ ] 6.2 Install `fieldcraft-cli` and run the pending smoke (mesh a sample body, solve one static step, compare one oracle quantity)
