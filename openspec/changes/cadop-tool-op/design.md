# Design: cadop-tool-op

## Context

Verified on the authoring machine, 2026-12-15:

- Branch `feat/cadop-tool-op` from `origin/dev` @ `39e7cbc8`, worktree
  `.agents/worktrees/cadop`.
- No proprietary binary is on PATH: `revit`, `rhino`, `solidworks`,
  `fusion360`, `altium`, `cadence`, `premiere`, `capcut`, and the
  bridge binaries checked (`rvt-mcp`, `solidcraft-cli`,
  `pcbcraft-cli`, `filmcraft-cli`) all report ABSENT. No smoke run is
  possible in this change; the evidence records smoke as pending.
- Web search returned HTTP 402 in this environment. Verification
  used the GitHub API and raw README fetches (status, licence,
  archive flag, last push, bridge mechanism) plus vendor
  documentation homepages fetched by URL with HTTP status recorded.
- [L1] neighbours exist only in unmerged sister branches:
  `solidcraft-model-parts` (feat/solidcraft-cad-ops),
  `pcbcraft-design-board` (feat/pcbcraft-eda-ops),
  `filmcraft-edit-video` (feat/content-creator-toolkit). Protocols
  link them by slug. In-branch neighbours that do exist:
  `modeling-3d`, `dfm`, `tolerances-fits`, `cad-cam-handoff` in
  manufacturing-robotics; `schematics-pcb-design` in schematics-pcb.

## Goals / Non-Goals

Goals:

- One operator skill per proprietary tool: Revit, Rhino, VisualARQ,
  SolidWorks, Fusion 360, Altium, Cadence, Premiere, CapCut.
- Every protocol declares its tier ([L2] or [L3]) and tries [L1]
  first by reference to the sister [L1] skill.
- Every [L2] claim names a verified third-party MCP bridge (repo,
  licence, last push, mechanism) over the tool's native scripting
  API. Third-party bridges are labelled as such; none is presented
  as vendor-official.
- Every [L3] protocol gives a concrete screenshot-driven GUI
  procedure and states its risks. [L3] is declared, never implied.

Non-Goals:

- Vendoring proprietary binaries, bridge code, or assets.
- Editing any toolkit `package.json`, the root `marketplace.json`,
  or existing reference skills. Catalogs are the controller step.
- Claiming a smoke run. No binary was executed in this change.
- Claiming an MCP server for VisualARQ or CapCut. None was verified
  for the live applications.

## Decisions

### D1: Tier order is [L1] reference, then [L2], then [L3]

Per macro-plan §6.2 (clarified 2026-12-15): [L1] is OSS plus a
local MCP server or local CLI/API (already built; reference, do
not duplicate). [L2] is proprietary plus a verified MCP server,
native CLI, or native scripting API. A proprietary app with a
verified CLI/API is acceptable at [L2] and comes before any
screenshot-based GUI work. [L3] GUI/screenshot is the declared
last resort only. Each
protocol opens with the [L1] attempt: if the OSS tool fits the job,
use `solidcraft-model-parts`, `pcbcraft-design-board`, or
`filmcraft-edit-video`. The proprietary path starts only when the
user's file, licence, or deliverable requires the proprietary tool
(for example a `.rvt`, `.prt`, `.brd`, or `.prproj` deliverable).

### D2: [L2] means a verified MCP, native CLI, or native API (clarified §6.2)

[L2] accepts three verified surfaces, in any order that fits the
tool: (a) a third-party MCP bridge over the native API, (b) the
tool's native CLI, (c) the tool's native scripting API called
directly. Option (b)/(c) needs no MCP server and SHALL NOT be
demoted to [L3] GUI work. A screenshot/RPA procedure is [L3] only,
declared, and last.

All seven [L2] tools automate through their native scripting API
(Revit API, RhinoCommon/Python, SolidWorks COM API, Fusion 360
`adsk` API, Altium DelphiScript, Cadence SKILL/Tcl-DBO, Premiere
UXP/CEP-ExtendScript). The MCP servers are third-party projects
that wrap that API. Verification = GitHub API record fetched
2026-12-15 (not archived, licence present unless flagged, recent
push) plus README mechanism (add-in, socket, COM, DelphiScript
bridge). Protocols instruct tool discovery at session start and
treat the live tool list as authoritative over protocol text.

### D3: VisualARQ and CapCut declare [L3]

- VisualARQ: GitHub repository search for `visualarq` in
  name/description returned 8 repositories, none an MCP server, none
  actively maintained as a bridge (latest meaningful pushes are
  2017–2025 content/script snippets). No MCP claim is made. Generic
  Rhino geometry can still go through `rhino-model-3d` [L2];
  VisualARQ-specific BIM objects (walls, slabs, schedules, IFC
  export) are operated by GUI with screenshot verification, after
  the agent checks in-session whether the installed VisualARQ
  exposes a scripting surface and records the answer.
- CapCut: ByteDance publishes no CapCut desktop API or MCP server.
  Third parties manipulate the draft project files (`cutcli`
  cookbook, MIT; SmartCut, MIT; VectCutAPI-backed server, no
  licence stated — flagged, not recommended as primary). File
  manipulation is a precursor, not live-app control: the draft must
  open in CapCut and export must be verified in the app. The skill
  therefore declares [L3] GUI/screenshot as its interaction mode,
  with draft generation as an optional [L1]-style precursor.

### D4: SSS shape — thin shim, substantive protocol

Each `SKILL.md` is a thin shim (frontmatter trigger description,
one pointer paragraph to `references/<name>/protocol.md`, protocol
SSOT). This matches the sister [L1] skills and the repo SSS gate.

### D5: Verification is a numbered step in every protocol

Checks use numbers and files, not screenshots alone: element
counts and parameters for BIM, bounding boxes for solids, ERC/DRC
for boards, `ffprobe` plus extracted frames for video. Screenshots
support the numbers under [L3]; they never replace them under [L2]
where the API can report state.

### D6: Session-shape honesty for in-process-only tools

Cadence SKILL/Tcl and Altium DelphiScript run inside the live GUI
process. Their [L2] protocols state that a live desktop session is
required, that headless batch equivalence is not claimed, and that
screenshot verification accompanies API edits. SolidWorks COM is
Windows-only; the protocol states the platform bound.

## Risks

- **Third-party bridge maturity.** Several bridges are beta/alpha
  (Fusion bridge self-labelled beta; one SolidWorks server states
  most tools are not validated on a live instance; the Altium
  bridge warns scripts can crash the DelphiScript engine). Each
  protocol repeats the upstream warning and requires a copy of the
  project before edits.
- **Licence gaps.** `fernandomaytorena/RhinoMCP` and
  `Atx-Guy/capcut-mcp-server` state no licence; `LTDZ-137666/
  allegro-mcp` reports NOASSERTION. Protocols name a licensed
  primary bridge and flag the unlicensed ones as do-not-vendor.
- **Version churn.** MCP bridges pin to host versions (Revit
  2022–2027, Rhino 8, SolidWorks 2021–2025, Cadence SPB 16.6–24.1).
  Protocols require a version check before the first edit.
- **Draft-schema drift (CapCut).** CapCut changes its draft format
  without notice. The [L3] protocol requires opening the generated
  draft, confirming every clip/caption, and verifying the export
  in-app before any completion claim.
- **No local smoke.** Every command-level statement is
  README-verified, not run-verified. The evidence lists the exact
  first-smoke commands per tool for the controller.

## Tier map (summary; evidence file is authoritative)

| Skill | Tier | Verified surface |
|---|---|---|
| `revit-model-bim` | [L2] | rvt-mcp (Apache-2.0) over Revit API |
| `rhino-model-3d` | [L2] | rhino3d-mcp (MIT) over Rhino Python/RhinoCommon |
| `visualarq-coordinate-bim` | [L3] | No MCP found; GUI + screenshots |
| `solidworks-model-parts` | [L2] | solidworks-automation-skill (MIT) over COM API |
| `fusion360-model-parts` | [L2] | fusion360-mcp-server (MIT) add-in over `adsk` API |
| `altium-design-board` | [L2] | eda-agent (Apache-2.0) over DelphiScript bridge |
| `cadence-design-board` | [L2] | boomflow-cadence-mcp (MIT) over SKILL/Tcl-DBO |
| `premiere-edit-video` | [L2] | Premiere Pro MCP (MIT) over CEP/UXP APIs |
| `capcut-edit-video` | [L3] | No official API; draft-file precursor + GUI |
