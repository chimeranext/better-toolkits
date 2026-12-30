# Design: solidcraft-cad-ops

## Context

Verified on the authoring machine, 2026-12-15:

- Branch `feat/solidcraft-cad-ops` from `origin/dev` @ `39e7cbc8`,
  clean tree, worktree `.agents/worktrees/solidcraft-cad`.
- `solidcraft-cli` and `solidcraft` are **not** on PATH and not in
  `~/.cargo/bin` or `~/.local/bin` (`which` exit 1, files absent).
  No smoke run against a real binary is possible in this change.
- Upstream source of truth: `tangency-labs/solidcraft` branch
  `main`, tree of 22602 entries (GitHub API, fetched 2026-12-15,
  not truncated). All documents named in the contract were fetched
  by raw GitHub URL: `README.md`, `docs/features.md` (the feature
  list and command catalogue), `docs/mcp.md`,
  `docs/control-protocol.md`, `docs/urdf.md`, `docs/mjcf.md`,
  `docs/weld-symbols.md`, `docs/weld-tool.md`, `docs/capabilities.md`,
  `docs/scripts.md`, `docs/building.md`, `docs/downloads.md`,
  `docs/python-api.md`, `docs/drawing-foundations.md`,
  `docs/drawing-gdt.md`, `docs/drawing-delivery.md`,
  `docs/book/src/guide/{features,files,assemblies,sheet-metal,`
  `sketching,getting-started,parameters,mcp}.md`, upstream
  `skills/README.md` plus `skills/solidcraft-{modeling,editing,`
  `checking,mechanisms,reporting,sheetmetal}/SKILL.md` and the
  modeling and mechanisms references, and `.agents/skills/`
  `solidcraft-{commands,file-formats}/SKILL.md`.
- Existing neighbours to extend by reference (not by edit):
  `skills/modeling-3d/SKILL.md` plus
  `references/modeling-3d/protocol.md` (parametric parts and
  assemblies, tool-agnostic), `skills/cad-cam-handoff/` (STEP, STL
  and quote packages), `skills/dfm/` and `skills/tolerances-fits/`.
  The new skills stay in manufacturing-robotics per macro-plan
  §2 [CAD] and Fase 2A. `welding-read-blueprints` is the skill
  ceded from Fase 9 ([DOM] to [MFG]).

## Goals / Non-Goals

**Goals:**

- Four operating skills an agent can execute against a real
  `solidcraft-cli`: model a part, export URDF, draft a workshop
  plan, and read a welding blueprint.
- Every command in a protocol exists in the upstream catalogue
  (`docs/features.md`), in `docs/mcp.md`, in a cited manual page
  (`docs/urdf.md`, `docs/weld-tool.md`, `docs/weld-symbols.md`), or
  in the upstream skills, and the protocol cites that path.
- Honest limits copied from the upstream docs own status sections.
  Planned commands stay marked planned.
- A pending-smoke declaration in the evidence, because the binary
  is absent.

**Non-Goals:**

- Vendoring SolidCraft code, binaries, or assets. The skills
  operate the external tool only (macro-plan §12.2).
- Editing `package.json` (toolkit catalog), root `marketplace.json`,
  or the existing reference skills. The controller integrates the
  catalog.
- Running a build, an export or a drawing. No binary, no smoke claim.
- Claiming standards compliance. Upstream GD&T and weld-symbol
  geometry is provisional foundation work, not sheet certification
  (`docs/drawing-gdt.md`, `docs/weld-symbols.md`).
- Covering every manual page. Sheet metal depth, rendering, plugins
  and the desktop GUI stay out. Each protocol names its boundary.

## Decisions

### D1: One command catalogue, four surfaces

SolidCraft runs the same commands from the app, the CLI, scripts,
the Python API and MCP (`docs/mcp.md` header, `docs/scripts.md`).
Protocols therefore teach the command ids once, then give the
invocation forms that fit the skill:

- CLI and scripts: `solidcraft-cli commands`,
  `solidcraft-cli commands --id solid.extrude`,
  `solidcraft-cli run script.json --out part.step`,
  `solidcraft-cli eval script.json`,
  `solidcraft-cli snapshot script.json --out shot.png`,
  `solidcraft-cli mcp`, `solidcraft-cli mcp --headless`,
  `solidcraft-cli mcp --connect 127.0.0.1:7878`,
  `uvx solidcraft mcp` (`docs/building.md`, `docs/mcp.md`,
  `docs/scripts.md`).
- Script: a JSON object `{"commands": [{"command": ...,`
  `"params": ...}]}` run by `solidcraft-cli run`
  (`docs/scripts.md`).
- MCP: tools `find_commands`, `call_command`, `batch`, `measure`,
  `inspect_design`, `body_topology`, `screenshot`,
  `skill_reference` by default, plus `list_commands`,
  `describe_command`, `execute`, `new_design`, `open`, `save` and
  `export` with `--all-tools` (`docs/mcp.md`, Tools and Core tools,
  and upstream `skills/README.md`).

Parameter schemas come from the binary at run time:
`solidcraft-cli commands --id <id>`, MCP `describe_command` and
`find_commands` return parameter docs and JSON schemas. Protocols
cite the manual tables but instruct the agent to confirm with the
binary first.

### D2: Skill split follows macro-plan §5 Fase 2A

| Skill | Verb-object | Upstream anchor |
|---|---|---|
| `solidcraft-model-parts` | model-parts | `docs/features.md` Sketch, Solid modelling and Timeline panels; `docs/mcp.md`; upstream `skills/solidcraft-modeling/` and `skills/solidcraft-editing/` |
| `solidcraft-export-urdf` | export-urdf | `docs/urdf.md`; `docs/features.md` Files and Assembly joints panels; upstream `skills/solidcraft-mechanisms/` |
| `cad-draft-workshop-plans` | draft-workshop-plans | `docs/features.md` `drawing.*` commands; `README.md` Drawings line; `docs/drawing-foundations.md` status |
| `welding-read-blueprints` | read-blueprints (welding) | `docs/weld-symbols.md`; `docs/weld-tool.md`; `docs/features.md` `weld.*` rows |

The split keeps each protocol inside one failure surface (a failed
feature, a refused URDF export, an unchecked sheet, a misread weld
symbol). Sheet-metal authoring stays with upstream
`skills/solidcraft-sheetmetal/` and is named as a neighbour, not
duplicated here.

### D3: SSS shape — thin shim, substantive protocol

Each `SKILL.md` is a thin shim: frontmatter with a trigger
description, then a `#` title and one pointer paragraph to
`references/<skill>/protocol.md` (protocol SSOT). This matches the
repo SSS gate (`.github/scripts/check-sss-shims.py`) and the
existing manufacturing skills. All operating content lives in the
protocol.

### D4: Formats are part of the operating contract

Protocols state inputs and outputs by format path, not by prose
only: `.sc` design containers (`.solidcraft` still opens),
STEP, IGES, 3MF, STL, OBJ and glTF (`docs/capabilities.md` Files),
URDF with binary STL link meshes (`docs/urdf.md`), drawing sheets
out to PDF, SVG, PNG or DXF (`README.md` Drawings line), and the
weld QA list as JSON or CSV (`docs/weld-tool.md`, `weld.export`).
Units: model millimetres inside SolidCraft, metres in exported
robot meshes (`docs/urdf.md` Files).

### D5: Verification is a skill step, not a footnote

Each protocol ends with checks against numbers computed before the
run: `measure` against the analytic volume and bounding box for a
part, an XML and mesh-existence pass for URDF, `drawing.check` plus
a sheet export for a workshop plan, and a side-by-side symbol
transcription against `weld.export` output for a welding blueprint.
Upstream status is quoted at fetch time and dated. The
`docs/capabilities.md` header states 75 of 76 public reference
parts match their analytic or FreeCAD-computed volume, area,
centre of mass and bounding box, with the other one a tracked bug.
Protocols repeat that scope and do not widen it.

## Risks

- **Command drift.** The catalogue is generated and `main` moves
  daily. Mitigation in every protocol: run
  `solidcraft-cli commands`, `find_commands` or `describe_command`
  first and treat the binary schema as authoritative.
- **Planned drawing commands.** `docs/features.md` lists several
  `drawing.*` ids with a `planned` sibling (for example GD&T and
  the sheet weld symbol). Mitigation: the workshop-plan protocol
  uses only non-planned ids and names the planned ones as not
  shipped. The welding protocol reads symbols as records and
  transcriptions, because sheet placement is foundation work
  (`docs/weld-symbols.md` header).
- **No local binary.** Every protocol command is doc-verified, not
  run-verified. The evidence declares the smoke pending with the
  exact commands to run once `solidcraft-cli` is installed.
- **Catalog integration is external.** The four names are not in
  `toolkits/manufacturing-robotics-toolkit/package.json` after this
  change. The delta spec states this as the controller step, and
  the proposal lists it under Impact.
- **Licence.** MIT OR Apache-2.0 upstream, name and logo artwork
  under a separate brand licence (`README.md` Licence). This repo
  rule permits short factual citations (command ids, parameter
  names, limits) with upstream path attribution. No upstream prose
  is copied at length, and no artwork is used.
