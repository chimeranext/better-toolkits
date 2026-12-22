# Evidence: solidcraft-cad-ops (Wave 3-L)

## Scope executed

Branch `feat/solidcraft-cad-ops` (base `origin/dev` @ `39e7cbc8`),
worktree `.agents/worktrees/solidcraft-cad`. No push was made.
Only claimed paths were staged (never `git add -A`):

- `openspec/changes/solidcraft-cad-ops/**`
- `toolkits/manufacturing-robotics-toolkit/skills/{solidcraft-model-parts,solidcraft-export-urdf,cad-draft-workshop-plans,welding-read-blueprints}/SKILL.md`
- `toolkits/manufacturing-robotics-toolkit/references/{solidcraft-model-parts,solidcraft-export-urdf,cad-draft-workshop-plans,welding-read-blueprints}/protocol.md`

Not touched (out of scope, controller integrates):
`toolkits/manufacturing-robotics-toolkit/package.json`, root
`.claude-plugin/marketplace.json`, and the existing reference
skills (`modeling-3d`, `cad-cam-handoff`, `dfm`,
`tolerances-fits`).

## Files created

| File | Lines |
|---|---|
| `openspec/changes/solidcraft-cad-ops/proposal.md` | 74 |
| `openspec/changes/solidcraft-cad-ops/design.md` | 173 |
| `openspec/changes/solidcraft-cad-ops/tasks.md` | 33 |
| `openspec/changes/solidcraft-cad-ops/specs/solidcraft-cad-ops/spec.md` | 117 |
| `toolkits/manufacturing-robotics-toolkit/skills/solidcraft-model-parts/SKILL.md` | 13 |
| `toolkits/manufacturing-robotics-toolkit/skills/solidcraft-export-urdf/SKILL.md` | 12 |
| `toolkits/manufacturing-robotics-toolkit/skills/cad-draft-workshop-plans/SKILL.md` | 13 |
| `toolkits/manufacturing-robotics-toolkit/skills/welding-read-blueprints/SKILL.md` | 13 |
| `toolkits/manufacturing-robotics-toolkit/references/solidcraft-model-parts/protocol.md` | 253 |
| `toolkits/manufacturing-robotics-toolkit/references/solidcraft-export-urdf/protocol.md` | 203 |
| `toolkits/manufacturing-robotics-toolkit/references/cad-draft-workshop-plans/protocol.md` | 222 |
| `toolkits/manufacturing-robotics-toolkit/references/welding-read-blueprints/protocol.md` | 217 |

This evidence file is the 13th file. It is committed last, in the
evidence commit below.

## Commits (logical groups, CvC)

| SHA | Message |
|---|---|
| `ef9ba396` | `docs(solidcraft-cad): add openspec change for solidcraft cad operation skills` |
| `d6181fd5` | `feat(manufacturing): add solidcraft model parts and export urdf skills` |
| `1c626d72` | `feat(manufacturing): add cad draft workshop plans and welding read blueprints skills` |
| (this file) | `docs(solidcraft-cad): record solidcraft cad evidence and pending smoke` |

All four messages were validated before commit with
`python3 shared/references/asd-ste100/scripts/prose_gate.py commit-msg <file>`
→ exit 0 each. The contract file `subordinate-solidcraft-cad.md`
was deleted before the last commit (it is also gitignored by
`.gitignore:67 subordinate-*.md` and was never staged).

## Commands run and results

### Upstream doc fetch (raw GitHub, branch `main`)

Python `urllib` fetch of every contract path into
`/tmp/opencode/solidcraft-docs/`. All OK (bytes):

- Core: `README.md` 4917, `docs/features.md` 62220,
  `docs/mcp.md` 134149, `docs/control-protocol.md` 210374,
  `docs/capabilities.md` 9649, `docs/scripts.md` 5386,
  `docs/building.md` 2625, `docs/downloads.md` 4953.
- Robot and welding: `docs/urdf.md` 18125, `docs/mjcf.md` 7839,
  `docs/weld-symbols.md` 10411, `docs/weld-tool.md` 14971.
- Drawings: `docs/drawing-gdt.md` 11709,
  `docs/drawing-delivery.md` 88504,
  `docs/drawing-foundations.md` 13453.
- Book guides: features 60370, files 67101, assemblies 101108,
  sheet-metal 60134, sketching 67038, getting-started 34974,
  parameters 16574, mcp 779.
- Upstream skills: `skills/README.md` 7371,
  `solidcraft-modeling` SKILL 13538 and reference 28043,
  `solidcraft-mechanisms` SKILL 16222 and reference 30020,
  `solidcraft-checking` 13166, `solidcraft-editing` 7049,
  `solidcraft-reporting` 9846, `solidcraft-sheetmetal` 3600.
- Git tree via API (`git/trees/main?recursive=1`): 22602 entries,
  not truncated. Saved at `/tmp/opencode/solidcraft-tree.json`.

Upstream repo facts from the trees API on 2026-12-15:
`tangency-labs/solidcraft`, default branch `main`, licence
Apache-2.0 in the API record and MIT OR Apache-2.0 in `README.md`
Licence (name and logo artwork under a separate brand licence),
description "an open-source parametric 3D CAD application built in
pure Rust. Desktop, web, and automation through MCP".

### Citation audit (every cited command exists upstream)

Script: extract backticked dotted command ids and JSON `"command"`
values from the 4 protocols, then substring-match each against the
fetched upstream corpus. Also substring-match every cited
`docs/...md` path against the fetched tree.

Result: model-parts 30 commands, export-urdf 13, workshop-plans 49,
welding-blueprints 7 — **0 missing** in every protocol. A second
explicit checklist of 93 ids (solid, sketch, parameters, timeline,
joint, component, body, drawing, weld and MCP tool names) also
returned **0 missing**. Log:
`/tmp/opencode/logs/citation-audit.log`.

### Local checks

| Command | Result |
|---|---|
| `which solidcraft-cli` | **exit 1** — not on PATH |
| `ls ~/.cargo/bin/solidcraft-cli ~/.local/bin/solidcraft-cli` | both absent |
| `python3 .github/scripts/check-sss-shims.py` | exit 0 — `566 skills, 0 new violation(s)` / `OK (shrink-only baseline holds)` |
| `python3 .github/scripts/check-prose-standards.py` | exit 0 — shrink-only baseline holds |
| `bash shared/scripts/check-mcp-status.sh` | exit 0 (one auth warning, not a failure) |
| `bash shared/bootstrap/scripts/sync-better-profile.sh --check --quiet` | exit 0 |
| `python3 .github/scripts/marketplace_versioning.py sync` | exit 0, no tree changes |
| `python3 .github/scripts/check-skills-catalog.py` | **exit 1** — see BLOCKED below |
| pre-commit on each commit (all hooks except the skipped one) | Passed |

The SSS count (566) does not increment for the four new folders in
its output, but it exits 0 with no new violations. This matches the
sibling fieldcraft-cae evidence note. It is recorded verbatim
rather than explained away.

## BLOCKED (out of scope, controller step)

`skills-catalog-check` (`.github/scripts/check-skills-catalog.py`)
fails by design until the controller registers the four names:

```text
SKILLS CATALOG DRIFT:
  - manufacturing-robotics-toolkit: missing_in_catalog=['cad-draft-workshop-plans', 'solidcraft-export-urdf', 'solidcraft-model-parts', 'welding-read-blueprints'] not_on_disk=[]
```

The contract assigns `package.json` to the controller, so the commit
hooks for this change used `SKIP=skills-catalog-check` (that single
hook only; every other hook ran and passed, including the SSS gate
and the ASD-STE100 commit prose gate). The first commit attempt
without the skip failed on this hook alone, with the same drift
text. Controller action before push or merge: register the four
names in
`toolkits/manufacturing-robotics-toolkit/package.json`, bump the
toolkit version per the marketplace SSOT rule in `AGENTS.md`, then
re-run `check-skills-catalog.py` to exit 0. Do not merge this branch
while the catalog drifts.

## Pending smoke (binary absent — NOT executed)

`solidcraft-cli` is not installed on the authoring machine (exit 1
above). No part build, URDF export, sheet draft or weld list run was
executed, and no protocol claims otherwise. Exact smoke to run
after install (release package, `uvx solidcraft mcp`, or
`cargo build --locked --release -p solidcraft-cli`):

```sh
solidcraft-cli commands --id solid.extrude
solidcraft-cli commands --id file.export
solidcraft-cli run plate.json --out plate.step --save plate.sc
solidcraft-cli mcp --headless --in robot.sc
solidcraft-cli skill solidcraft-modeling reference.md
```

Smoke steps in order: build the worked plate example from upstream
`skills/solidcraft-modeling/reference.md` and compare `measure`
volume and face count with the documented values; open one jointed
assembly headless and export URDF, then run the five XML and mesh
checks in the export-urdf protocol; create one drawing sheet, run
`drawing.check`, and export it; list model welds with `weld.export`
on a design that carries welds, or create one fillet weld first.

Acceptance for the smoke: measured volume and faces match the
documented plate example; every URDF mesh file exists and every
moving joint has positive effort and velocity with ordered limits;
`drawing.check` returns no open finding; the weld QA list matches
the created weld record. Until then every protocol command is
doc-verified (citation audit above), not run-verified.

## Uncertainties

- The macro-plan file itself was not found in this tree. A search
  for the macro-plan and for SolidCraft returned no local document.
  The Fase 2A assignment, the §12.2 operate-only rule and the
  `welding-read-blueprints` cession ([DOM] to [MFG]) are taken from
  the contract file, in the same pattern as the closed sibling
  changes `fieldcraft-cae-ops` (Fase 2B) and `pcbcraft-eda-ops`
  (Fase 2C) in their worktrees. If the macro-plan text assigns
  different boundaries, the controller must reconcile them.
- Upstream `main` moves daily. Command ids and parameters were
  verified against the fetched snapshot (2026-12-15). Each protocol
  instructs the agent to confirm with `solidcraft-cli commands`,
  `find_commands` or `describe_command` at run time.
- The workshop-plan protocol distinguishes shipped `drawing.*` ids
  from `.planned` siblings in `docs/features.md`. That split was
  read from the fetched table. The installed binary remains the
  authority, and the protocol says so.
- Substring citation audit proves each command id appears upstream.
  It does not prove parameter-level correctness. Parameter tables
  were transcribed from the cited upstream sections (`docs/urdf.md`
  parameters, `docs/weld-symbols.md` contract, `docs/weld-tool.md`
  size keys) and cross-checked against `docs/features.md`.
- The `welding-read-blueprints` skill reads ISO 2553:2019 and AWS
  A2.4:2020 symbols as records and transcriptions. Upstream states
  that its weld-symbol geometry is foundation work with provisional
  proportions, not standards certification. The protocol repeats
  that limit and forbids silent size conversion between systems.
