# Tasks: cadop-tool-op

## 1. OpenSpec change scaffold

- [x] 1.1 Write `openspec/changes/cadop-tool-op/proposal.md`
- [x] 1.2 Write `openspec/changes/cadop-tool-op/design.md` (context, tier policy, decisions D1–D6, risks)
- [x] 1.3 Write `openspec/changes/cadop-tool-op/specs/cadop-tool-op/spec.md` (delta spec)

## 2. Verification base (2026-12-15)

- [x] 2.1 GitHub API search + repo records for an MCP server per tool (stars, archived flag, licence, last push): Revit, Rhino, VisualARQ, SolidWorks, Fusion 360, Altium, Cadence, Premiere, CapCut
- [x] 2.2 Fetch README mechanism (add-in, socket, COM, script bridge, draft file) for the primary bridge of each [L2] tool
- [x] 2.3 Record absence: no proprietary binary on PATH on the authoring machine; VisualARQ search = 8 repos, none an MCP server; CapCut has no official API/MCP
- [x] 2.4 Vendor documentation homepages fetched with HTTP status (Autodesk Revit/Fusion help, RhinoCommon, SolidWorks API help, Altium docs, Adobe Premiere developer, CapCut)

## 3. Manufacturing skills (CAD/BIM)

- [x] 3.1 `revit-model-bim` [L2]: shim + protocol (rvt-mcp over Revit API, [L1] `solidcraft-model-parts` first, element/parameter verification)
- [x] 3.2 `rhino-model-3d` [L2]: shim + protocol (rhino3d-mcp MIT over Rhino Python, [L1] first, geometry checks)
- [x] 3.3 `visualarq-coordinate-bim` [L3]: shim + protocol (no MCP verified; generic Rhino via `rhino-model-3d`, VisualARQ objects by declared GUI/screenshot procedure with risks)
- [x] 3.4 `solidworks-model-parts` [L2]: shim + protocol (MIT automation skill/MCP over COM, Windows bound, alpha warnings repeated)
- [x] 3.5 `fusion360-model-parts` [L2]: shim + protocol (MIT MCP server + add-in over `adsk`, beta label repeated)

## 4. PCB skills (EDA)

- [x] 4.1 `altium-design-board` [L2]: shim + protocol (eda-agent Apache-2.0 DelphiScript bridge, crash warning repeated, ERC/DRC + export checks, [L1] `pcbcraft-design-board` first)
- [x] 4.2 `cadence-design-board` [L2]: shim + protocol (boomflow-cadence-mcp MIT Tcl/DBO + SKILL bridges, live-session bound stated, unlicensed alternate flagged)

## 5. Media skills (video)

- [x] 5.1 `premiere-edit-video` [L2]: shim + protocol (MIT Premiere MCP over CEP/UXP, discovery first, `ffprobe` + frame verification, [L1] `filmcraft-edit-video` first)
- [x] 5.2 `capcut-edit-video` [L3]: shim + protocol (no official API; draft-generation precursor via MIT `cutcli` cookbook, then declared GUI/screenshot operation with drift risks)

## 6. Evidence and commits

- [x] 6.1 Write `openspec/changes/cadop-tool-op/evidence/evidence-cadop.md` (per-tool tier table, verification commands and results, pending smokes)
- [x] 6.2 Run the STE prose gate (`prose_gate.py commit-msg`) on each commit message; validate shims against the SSS shape
- [x] 6.3 Commit in logical groups staging only claimed paths; delete `subordinate-cadop.md` before the last commit; do not push

## 7. Out of scope for this change (controller)

- [ ] 7.1 Register the nine names in their toolkit `package.json` skills catalogs and bump versions (manufacturing-robotics, schematics-pcb-design, content-creator)
- [ ] 7.2 Install each proprietary tool + bridge and run the pending smokes listed in the evidence
- [ ] 7.3 Create any missing `content-creator-toolkit` catalog files on the integration branch
