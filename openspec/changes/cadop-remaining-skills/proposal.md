# Proposal: cadop-remaining-skills

## Why

Phase 8 [CADOP] of the macro-plan lists operator skills for
proprietary tools under the adoption policy in §6.2 (decided
2026-12-15). The sibling change `cadop-tool-op` covers nine tools
(Revit, Rhino, VisualARQ, SolidWorks, Fusion 360, Altium, Cadence,
Premiere, CapCut). Four skills from the same phase remain missing:
`autocad-draft-2d`, `audition-mix-audio`, `ableton-produce-music`,
and `aftereffects-animate-titles`.

The policy requires this order for every skill: [L1] OSS with a
local MCP server or local CLI/API first (reference the skills built
in Phases 2-3, never duplicate them); [L2] proprietary tool with a
verified MCP server, native CLI, or native scripting API; [L3]
GUI/screenshot operation as the declared last resort. No protocol
may claim an MCP server, CLI, or API that was not verified for that
tool on 2026-12-15.

## What Changes

- Add OpenSpec change `cadop-remaining-skills` (proposal, design,
  tasks, delta spec, evidence).
- manufacturing-robotics-toolkit: add `autocad-draft-2d` [L2] as a
  thin `SKILL.md` shim plus `references/autocad-draft-2d/protocol.md`.
- content-creator-toolkit (new subdirectories on this branch): add
  `audition-mix-audio` [L2], `ableton-produce-music` [L2], and
  `aftereffects-animate-titles` [L2], each as a thin `SKILL.md` shim
  plus `references/<name>/protocol.md`.
- Each protocol tries [L1] first by slug (`opencadstudio-draft-dwg`,
  `filmcraft-edit-video`, `solidcraft-model-parts`,
  `pcbcraft-design-board`), then declares its verified [L2] surface,
  its operating boundary, its verification steps, and its declared
  [L3] GUI fallback with risks.
- No toolkit `package.json` catalog, root `marketplace.json`, or
  foreign file is edited. No proprietary binary, code, or asset is
  vendored.

## Capabilities

### New Capabilities

- `cadop-remaining-skills`: operator skills for AutoCAD 2D drafting,
  Adobe Audition audio mixing, Ableton Live music production, and
  Adobe After Effects title animation, each declaring its tier, its
  verified MCP/API evidence, and its pending smokes.

### Modified Capabilities

- None. Existing skills and protocols remain unchanged. The [L1]
  skills built in sister branches are referenced by slug, never
  copied.

## Impact

- Code and docs: 4 new skill shims, 4 new protocol files, and this
  OpenSpec change. No existing file is edited.
- Runtime: no new dependency enters the repo. Each skill requires an
  external proprietary tool plus a third-party MCP bridge or native
  scripting API on the operator machine (see evidence).
- Licence: every cited bridge keeps its own licence (MIT or
  Apache-2.0), stated in its protocol. `opencadstudio-draft-dwg` is
  GPL-3.0 and is operated externally only; its code and assets are
  never vendored.
