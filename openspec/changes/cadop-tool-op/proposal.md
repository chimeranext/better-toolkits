# Proposal: cadop-tool-op

## Why

The manufacturing-robotics, schematics-pcb-design, and content-creator
toolkits hold tool-agnostic reference material for CAD, BIM, PCB, and
video work. They give no operating surface for the proprietary tools
users actually run: Revit, Rhino, VisualARQ, SolidWorks, Fusion 360,
Altium Designer, Cadence Allegro/OrCAD, Premiere Pro, and CapCut.

The macro-plan adoption policy (§6.2, clarified 2026-12-15) sets
three tiers. [L1] is OSS plus a local MCP server or local CLI/API,
already built in Phases 2–3 (`solidcraft-model-parts`,
`pcbcraft-design-board`, `filmcraft-edit-video`). [L2] is a
proprietary tool plus a verified MCP server, native CLI, or native
scripting API. A proprietary app with a verified CLI/API is
acceptable at [L2] and SHALL be used before any screenshot-based
GUI operation. [L3] is GUI operation by screenshot capture, only
as the declared last resort. An MCP server, CLI, or API SHALL NOT
be claimed for a tool until it is verified for that tool.

This change adds nine operator skills, one per proprietary tool.
Each protocol tries [L1] first by reference (no duplication), then
declares its real tier and interaction mode. Two tools have no
verified native MCP/API path today: VisualARQ (no MCP server found)
and CapCut (no official API; third parties only manipulate project
files). Those two declare [L3] GUI/screenshot operation. That
declaration is a valid deliverable, not a blockage.

## What Changes

- Add OpenSpec change `cadop-tool-op` (this folder; proposal, design,
  tasks, delta spec, and evidence).
- manufacturing-robotics-toolkit: add five skills —
  `revit-model-bim` [L2], `rhino-model-3d` [L2],
  `visualarq-coordinate-bim` [L3], `solidworks-model-parts` [L2],
  `fusion360-model-parts` [L2].
- schematics-pcb-design-toolkit: add two skills —
  `altium-design-board` [L2], `cadence-design-board` [L2].
- content-creator-toolkit (new toolkit directory on this branch):
  add two skills — `premiere-edit-video` [L2], `capcut-edit-video` [L3].
- Each skill is a thin `SKILL.md` shim under
  `toolkits/<toolkit>/skills/<name>/` plus one substantive protocol
  under `toolkits/<toolkit>/references/<name>/protocol.md`.
- Out of scope (controller integrates): every toolkit `package.json`
  skills catalog, the root `marketplace.json`, and any version bump.
  No proprietary binary, code, or asset is vendored.

## Capabilities

### New Capabilities

- `cadop-tool-op`: operator skills for proprietary CAD/BIM/PCB/media
  tools under the [L1]/[L2]/[L3] adoption policy, each declaring its
  tier, its verified MCP/API evidence or its verified absence, and
  the [L3] GUI fallback procedure with its risks.

### Modified Capabilities

- None. Existing reference skills stay unchanged. The [L1] skills
  built in sister branches (`solidcraft-model-parts`,
  `pcbcraft-design-board`, `filmcraft-edit-video`) are referenced by
  slug, never copied.

## Impact

- Code and docs: 9 new shim folders, 9 new protocol folders, and this
  OpenSpec change. No existing file is edited.
- Runtime: no new dependency enters the repo. The skills require a
  locally installed proprietary tool plus its third-party MCP bridge
  (see evidence). No proprietary binary is installed on the
  authoring machine, so every smoke run is recorded as pending.
- Licence: each cited MCP bridge keeps its own licence, stated in
  its protocol. This change copies no upstream code or prose beyond
  short factual citations (tool counts, ports, entry points) with
  attribution.
