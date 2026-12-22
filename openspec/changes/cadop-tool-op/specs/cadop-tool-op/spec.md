# cadop-tool-op Specification

## Purpose

Operator skills for proprietary CAD, BIM, PCB, and media tools
under the macro-plan §6.2 adoption policy (clarified 2026-12-15):
[L1] OSS plus a local MCP server or local CLI/API first (reference
only, already built), [L2] proprietary tool plus a verified MCP
server, native CLI, or native scripting API, [L3] GUI operation by
screenshot only as the declared last resort. This change revises
no existing capability; it adds nine skills and their protocols.

## ADDED Requirements

### Requirement: Nine proprietary-tool skills in SSS shape

The toolkits SHALL contain nine skills — `revit-model-bim`,
`rhino-model-3d`, `visualarq-coordinate-bim`,
`solidworks-model-parts`, `fusion360-model-parts`,
`altium-design-board`, `cadence-design-board`,
`premiere-edit-video`, `capcut-edit-video` — each as a thin
`SKILL.md` shim under `toolkits/<toolkit>/skills/<name>/` whose body
points to `toolkits/<toolkit>/references/<name>/protocol.md` as the
protocol SSOT.

#### Scenario: Agent loads a skill

- **WHEN** a user asks to model a wall in Revit, route a board in
  Altium, or cut a sequence in Premiere
- **THEN** the agent reads the matching shim, follows it to the
  protocol, and operates the declared tier surface

### Requirement: Every protocol declares its tier and tries [L1] first

Each protocol SHALL state its tier ([L2] or [L3]) in its opening
lines and SHALL instruct the agent to try the [L1] OSS path first
by reference to `solidcraft-model-parts`, `pcbcraft-design-board`,
or `filmcraft-edit-video` (sister-branch skills, linked by slug,
never copied). The proprietary path SHALL start only when the
deliverable requires the proprietary tool or file format.

#### Scenario: OSS tool fits the job

- **WHEN** a user asks for a parametric part with no SolidWorks
  deliverable attached
- **THEN** the agent uses the [L1] `solidcraft-model-parts` path
  and reports that choice instead of opening SolidWorks

### Requirement: [L2] claims rest on verified surfaces only

Each [L2] protocol SHALL name its verified surface — MCP bridge,
native CLI, or native scripting API — with repository or vendor
documentation, licence where a third party is involved, and
verification date. A third-party bridge SHALL be labelled as such
(not vendor-official). The protocol SHALL instruct runtime tool
discovery before the first mutating call, and SHALL place the
[L3] GUI fallback after the MCP, CLI, and API paths. A protocol
SHALL NOT name an MCP tool, CLI command, parameter, or port that
its cited source does not support.

#### Scenario: Bridge is absent at run time

- **WHEN** the operator machine has no bridge binary for the tool
- **THEN** the agent stops, reports the missing prerequisite, and
  claims no edit, model, route, or export

### Requirement: [L3] is declared with procedure and risks

The [L3] protocols (`visualarq-coordinate-bim`,
`capcut-edit-video`) SHALL declare GUI/screenshot operation as the
interaction mode, SHALL give an ordered screenshot-driven
procedure, and SHALL state the [L3] risks (modal dialogs, focus
loss, coordinate drift, no programmatic undo, format drift).
Completion SHALL require in-app verification of the saved project
or exported file, not a screenshot alone.

#### Scenario: CapCut draft opens with missing media

- **WHEN** a generated CapCut draft opens without its clips
- **THEN** the agent reports the defect, fixes the draft or the
  media links, and re-verifies in the app before any completion
  claim

### Requirement: External operation only, catalogs untouched

The skills SHALL operate external installs of the proprietary
tools and their bridges. This change SHALL NOT add proprietary
code, binaries, or assets to the repo, and SHALL NOT edit any
toolkit `package.json` catalog or the root `marketplace.json`.
Catalog registration is the controller step.

#### Scenario: Reviewer checks the diff

- **WHEN** a reviewer lists the files changed by this change
- **THEN** every path is under `openspec/changes/cadop-tool-op/`,
  `toolkits/manufacturing-robotics-toolkit/skills/` or
  `references/` for the five manufacturing skills,
  `toolkits/schematics-pcb-design-toolkit/skills/` or `references/`
  for the two PCB skills, or
  `toolkits/content-creator-toolkit/skills/` or `references/` for
  the two media skills
