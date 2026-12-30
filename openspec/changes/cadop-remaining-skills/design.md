# Design: cadop-remaining-skills

## Context

Verified on the authoring machine, 2026-12-15:

- Branch `feat/cadop-remaining-skills` from `origin/dev` @ `39e7cbc8`,
  worktree `.agents/worktrees/cadop-remaining`.
- No proprietary binary is on PATH: `autocad`, `accoreconsole`,
  `acad`, `audition`, `ableton`, `aerender`, and `aftereffects` all
  report ABSENT. `ffmpeg` and `ffprobe` are present at `/usr/bin`.
  No smoke run is possible in this change; the evidence records every
  smoke as pending.
- GitHub API searches and raw README fetches ran 2026-12-15 with
  licence, archive flag, last push, and bridge mechanism recorded.
- Vendor documentation URLs fetched with HTTP status recorded:
  help.autodesk.com/view/ACD/2026/ENU/ (200),
  developer.adobe.com/audition/ (200),
  helpx.adobe.com/after-effects/using/scripts.html (200),
  www.ableton.com/en/live/ (200). Ableton's third-party remote-script
  help article returned 403 to the automated fetch; no claim in the
  protocol relies on that page.
- [L1] neighbours exist only in unmerged sister branches:
  `solidcraft-model-parts` (feat/solidcraft-cad-ops),
  `pcbcraft-design-board` (feat/pcbcraft-eda-ops),
  `filmcraft-edit-video` (feat/content-creator-toolkit), and
  `animation-render-reels` (feat/content-creator-toolkit).
  `opencadstudio-draft-dwg` is an external GPL-3.0 tool named in
  macro-plan §12.5; its code and assets are never vendored.
  Macro-plan §12.5 candidates `soundcraft-mix-audio`,
  `loopcraft-make-beats`, and `effectcraft-animate-graphics` are not
  present on any branch at this base (`git log --all` found no path
  match); protocols mention them only as future [L1] candidates, not
  as existing packages.

## Goals / Non-Goals

Goals:

- One operator skill for each remaining Phase 8 tool: AutoCAD 2D
  drafting, Audition audio mixing, Ableton Live music production,
  After Effects title animation.
- Every protocol tries [L1] first by slug, then declares its verified
  [L2] surface (MCP bridge and/or native API) with licence, date,
  and mechanism.
- Every protocol states operating boundaries, verification by numbers
  and files, honest limits, and the declared [L3] GUI fallback with
  its risks.
- No unverified MCP tool, CLI command, parameter, or port is named.

Non-Goals:

- Vendoring proprietary binaries, bridge code, or assets.
- Editing any toolkit `package.json`, the root `marketplace.json`,
  or any existing file owned by sister branches.
- Claiming a smoke run. No proprietary binary was executed here.

## Decisions

### D1: [L2] for all four tools through verified third-party bridges over native APIs

- **AutoCAD**: `puran-water/autocad-mcp` (MIT, 763 stars, pushed
  2026-12-06) exposes 8 consolidated MCP stdio tools over a File IPC
  AutoLISP queue on Windows (AutoCAD LT 2024+) and a headless ezdxf
  backend on any platform. Alternate `U-C4N/Autocad-MCP` (MIT, 585
  stars, pushed 2026-12-11) drives live AutoCAD through COM on
  Windows or headless ezdxf anywhere, with runtime discovery
  (`search_tools`, `describe_tool`, `call_tool`) and pinned tools
  (`cad_batch`, `drawing_info`, `entity_list`). Native API: AutoLISP
  and AutoCAD automation; vendor AutoCAD 2026 help returned 200.
- **Audition**: `Brainferno/brainferno-mcp-bridge` (Apache-2.0,
  pushed 2026-11-22) drives a live Audition session through a CEP
  panel and ExtendScript ES3, with 12 `au_*` tools (state, 600+ menu
  commands, Favorites, markers, transport, open/save/export, API
  dump) and 9 ffmpeg audio tools that run with Adobe apps closed.
  Adobe's Audition developer portal (200) documents panels, control
  surface API, file formats, session interchange, and metadata.
  `h20ray/audition-mcp` (MIT, 1 star) is an ffmpeg engine, not live
  Audition control; its own README states a CEP bridge is a planned
  phase, so protocols label it a precursor.
- **Ableton Live**: `ahujasid/ableton-mcp` (MIT, 3582 stars, pushed
  2026-11-28) pairs a Python MCP server with a Live MIDI Remote
  Script that opens a local socket server (Live 10+). Alternate
  `wstierhout/ableton-live-mcp` (MIT, 127 stars, pushed 2026-11-30)
  exposes 73 typed tools through a Remote Script plus offline
  `.als`/`.adg` inspection, validated on macOS Live 12.4.16. Native
  API: Ableton Live MIDI Remote Scripts (Python Live API).
- **After Effects**: `kumoproductions/mcp-aftereffects` (MIT, 231
  stars, pushed 2026-10-23) controls a running After Effects
  2024-2026 over file IPC and ExtendScript, with 11 tools
  (`ae_project_info`, `ae_comp_info`, `ae_layer_info`,
  `ae_version_info`, `ae_context`, `ae_save_project`,
  `ae_project_export_json`, `ae_project_import_json`,
  `ae_render_frame`, `ae_catalog`, `ae_do`), read-only mode, backup
  and restore, and undo groups. Alternate `Dakkshin/after-effects-mcp`
  (MIT, 1029 stars, pushed 2026-04-01) uses an ExtendScript panel
  (`mcp-bridge-auto.jsx`). Native API: After Effects ExtendScript;
  vendor help page `scripts.html` returned 200.

All four bridges are third-party projects, not vendor products. Each
protocol instructs runtime discovery before the first mutating call
and treats the discovered tool list as authoritative over protocol
text.

### D2: [L1] first by slug, never copied

Each protocol opens with the [L1] attempt:

- AutoCAD 2D: use `opencadstudio-draft-dwg` (external GPL-3.0,
  operated via CLI/MCP) for DXF/DWG drafting with no AutoCAD
  deliverable; use `solidcraft-model-parts` for parametric 3D solids.
- Audition: use `filmcraft-edit-video` (audio timeline steps) or
  local `ffmpeg`/`ffprobe` when no Audition `.sesx` or exported
  Audition mix is required.
- Ableton: no OSS music-production operator skill exists on any
  branch at this base; protocols name macro-plan §12.5 candidates
  (`soundcraft-mix-audio`, `loopcraft-make-beats`) only as future
  [L1] paths, not as installed packages.
- After Effects: use `filmcraft-edit-video` (titles/captions on a
  timeline) or `animation-render-reels` (HyperFrames vertical
  animation) when no `.aep` deliverable is required.

### D3: Verification by numbers and files, with declared [L3] fallback

Each protocol verifies the output artifact, not just tool success:
drawing entity/layer counts and DXF read-back for AutoCAD; EBU R128
loudness, true peak, `ffprobe`, and export re-check for Audition;
saved `.als` state read-back or offline diff plus live set state for
Ableton; rendered PNG frames inspected and exported video checked
with `ffprobe` and extracted frames for After Effects. Every protocol
includes a declared [L3] GUI/screenshot fallback paragraph with
risks, used only after MCP, native CLI, and native API paths are
unavailable.

### D4: SSS shape — thin shim, substantive protocol

Each `SKILL.md` is a thin shim (frontmatter trigger description, one
pointer paragraph to `references/<name>/protocol.md`, protocol SSOT).
The body has exactly two paragraphs so the SSS gate passes without a
baseline entry.

## Risks

- **Third-party bridge maturity.** Audition's bridge is young
  (5 stars) and Audition's scripting surface is thinly documented;
  After Effects bridges differ in permissions and panel setup;
  Ableton's primary bridge has telemetry on by default and requires
  a Remote Script selection; AutoCAD live control is Windows-only.
  Protocols repeat these warnings and require copies before edits.
- **Platform bounds.** AutoCAD LT live backend is Windows-only
  (LT for Mac has no AutoLISP). Ableton alternate bridge is validated
  only on macOS Live 12.4.16. After Effects primary bridge requires
  Node.js 24+.
- **Version churn.** Bridge tool counts and host support ranges are
  upstream README claims on 2026-12-15, not measurements here.
  Protocols pin versions and use runtime discovery.
- **No local smoke.** Every command-level statement is
  README-verified, not run-verified. Evidence lists one first-smoke
  cycle per tool for the controller.

## Tier map (summary; evidence file is authoritative)

| Skill | Tier | Verified surface |
|---|---|---|
| `autocad-draft-2d` | [L2] | puran-water/autocad-mcp (MIT) over AutoLISP File IPC + ezdxf; alternate U-C4N/Autocad-MCP (MIT) COM + ezdxf; [L1] opencadstudio-draft-dwg / solidcraft-model-parts |
| `audition-mix-audio` | [L2] | Brainferno MCP Bridge (Apache-2.0) CEP panel + ExtendScript + ffmpeg lane; [L1] filmcraft-edit-video / ffmpeg |
| `ableton-produce-music` | [L2] | ahujasid/ableton-mcp (MIT) Remote Script socket; alternate wstierhout/ableton-live-mcp (MIT) 73 tools + offline `.als` |
| `aftereffects-animate-titles` | [L2] | kumoproductions/mcp-aftereffects (MIT) file IPC + ExtendScript; alternate Dakkshin/after-effects-mcp (MIT) panel; vendor ExtendScript help 200 |
