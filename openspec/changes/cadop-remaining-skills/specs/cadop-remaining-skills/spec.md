# cadop-remaining-skills Specification

## Purpose

Operator skills for the four remaining Phase 8 [CADOP] proprietary
tools under the macro-plan §6.2 adoption policy: AutoCAD 2D drafting,
Adobe Audition audio mixing, Ableton Live music production, and Adobe
After Effects title animation. Each skill declares its tier, its
verified MCP/API surface or verified absence, and the [L3]
GUI/screenshot fallback with its risks. This change adds four skills
and revises no existing capability.

## ADDED Requirements

### Requirement: Four remaining CADOP skills in SSS shape

The repository SHALL contain four skills — `autocad-draft-2d` in
`toolkits/manufacturing-robotics-toolkit/`, and `audition-mix-audio`,
`ableton-produce-music`, `aftereffects-animate-titles` in
`toolkits/content-creator-toolkit/` — each as a thin `SKILL.md` shim
whose body has exactly a title paragraph and one pointer paragraph to
`toolkits/<toolkit>/references/<name>/protocol.md` marked
`(protocol SSOT)`.

#### Scenario: Agent loads a skill

- **WHEN** a user asks to draft a 2D drawing in AutoCAD, mix an
  Audition session, produce a track in Ableton Live, or animate
  titles in After Effects
- **THEN** the agent reads the matching shim, follows it to the
  protocol, and operates the declared tier surface

### Requirement: Every protocol declares its tier and tries [L1] first

Each protocol SHALL state its tier ([L2] or [L3]) in its opening
lines and SHALL instruct the agent to try the [L1] OSS path first by
reference to `opencadstudio-draft-dwg`, `solidcraft-model-parts`,
`filmcraft-edit-video`, or `animation-render-reels` (linked by slug,
never copied). Where no [L1] skill exists on any branch, the protocol
SHALL state that fact instead of naming a non-existent package.

#### Scenario: OSS tool fits the job

- **WHEN** a user asks for a 2D DXF drawing with no AutoCAD
  deliverable or for animated titles with no `.aep` deliverable
- **THEN** the agent uses the [L1] `opencadstudio-draft-dwg` or
  `filmcraft-edit-video` path and reports that choice

### Requirement: [L2] claims rest on verified surfaces only

Each [L2] protocol SHALL name its verified surface — MCP bridge,
native CLI, or native scripting API — with repository or vendor
documentation, licence where a third party is involved, and
verification date. A third-party bridge SHALL be labelled as such
(not vendor-official). The protocol SHALL instruct runtime tool
discovery before the first mutating call and SHALL NOT name an MCP
tool, CLI command, parameter, or port that its cited source does not
support.

#### Scenario: Bridge is absent at run time

- **WHEN** the operator machine has no bridge or proprietary tool
  installed
- **THEN** the agent stops, reports the missing prerequisite, and
  claims no drawing, mix, track, animation, or export

### Requirement: Declared [L3] fallback and output verification

Each protocol SHALL include a [L3] GUI/screenshot fallback paragraph
used only after MCP, native CLI, and native API paths are unavailable,
stating its risks. Each protocol SHALL define output verification by
files and numbers (drawing entity/layer read-back, loudness and
`ffprobe`, `.als` state read-back, rendered frames and export check)
and SHALL NOT accept tool success alone.

#### Scenario: Tool reports success on a cut that missed

- **WHEN** a drawing edit changes no entity count or an export
  changes no loudness or frame content
- **THEN** the agent reports the mismatch and does not claim the
  deliverable is complete

### Requirement: External operation only, catalogs untouched

The skills SHALL operate external installs of the proprietary tools
and their bridges. This change SHALL NOT add proprietary code,
binaries, or assets to the repo, SHALL NOT vendor GPL-3.0
OpenCADStudio code, and SHALL NOT edit any toolkit `package.json`
catalog or the root `marketplace.json`. Catalog registration is the
controller step.

#### Scenario: Reviewer checks the diff

- **WHEN** a reviewer lists files changed by this change
- **THEN** every path is under
  `openspec/changes/cadop-remaining-skills/`,
  `toolkits/manufacturing-robotics-toolkit/{skills,references}/autocad-draft-2d/`,
  or
  `toolkits/content-creator-toolkit/{skills,references}/{audition-mix-audio,ableton-produce-music,aftereffects-animate-titles}/`
