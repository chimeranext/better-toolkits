# fusion360-model-parts — protocol

**Tier: [L2].** Proprietary host (Autodesk Fusion 360) driven
through a third-party MCP server and an in-app add-in over the
native Fusion 360 API (`adsk`, Python/C++). The bridge is not an
Autodesk product.

## When to use

- The deliverable is a Fusion 360 design or an export from a
  live Fusion session (STEP, STL/3MF, drawings where supported).
- The user asks to create, read, or modify bodies/components in
  Fusion 360 through an agent.

Do not use for a generic solid with no Fusion deliverable. Try
[L1] `solidcraft-model-parts` first. Neighbours: `modeling-3d`,
`dfm`, `tolerances-fits`, `cad-cam-handoff`.

## Verified surface (fetched 2026-12-15)

- Primary bridge: `faust-machines/fusion360-mcp-server` — MIT,
  not archived, last push 2026-10-06, self-labelled **beta**
  ("APIs and tool behavior may change between releases").
  Mechanism per README: MCP client over stdio to a Python MCP
  server, then TCP localhost:9876 to the Fusion360MCP add-in
  installed in Fusion's AddIns folder; start the add-in in
  Fusion (Shift+S → Add-Ins → Fusion360MCP → Run). It reports a
  listening banner in the TEXT COMMANDS window.
  https://github.com/faust-machines/fusion360-mcp-server
- Alternate bridge: `ndoo/fusion360-mcp-bridge` — MIT, minimal
  bridge with two documented tools: `fusion_execute` (run Python
  with full `adsk.*` access inside Fusion) and
  `fusion_screenshot` (viewport PNG). Useful when a small,
  auditable surface beats a large tool catalogue.
- Native API: Fusion 360 API. Vendor help home fetched
  2026-12-15 with HTTP 200 (help.autodesk.com/view/fusion360/).

## Operating boundary

- The add-in runs inside the user's Fusion session. Work in a
  new or copied design; never overwrite the only original.
- `fusion_execute`-style access is arbitrary code execution in
  the host app. Keep script text in the task evidence.
- Discover the live tool list first. Do not guess `adsk` class or
  method names; confirm against the installed Fusion API docs or
  a read-only probe call.

## Workflow

1. **Try [L1] first.** No Fusion deliverable: `solidcraft-model-parts`.
2. **Install and start the add-in.** Per the bridge README for
   the host OS. Confirm the listening banner. List live MCP tools.
3. **Inspect the design.** Read the active design: components,
   bodies, parameters, units. Compute plan numbers (expected
   bounding box, volume, hole positions) before creation calls.
4. **Build in stages.** Base solid, features, holes/patterns,
   fillets last. Read back body properties after each stage. A
   cut that changes no volume has missed, even on success.
5. **Verify.** Compare measured bounding box/volume/centre
   against the plan. Take one viewport screenshot for the
   record. Export to the agreed format and confirm the output
   file exists with non-trivial size.
6. **Report.** Design path/name, Fusion version, bridge and
   version, stages run, measured vs. planned values, script
   texts or tool calls used.

## GUI fallback ([L3], only after MCP, native CLI, and native API paths are unavailable)

Screenshot-driven timeline work: screenshot the timeline, edit
one feature, screenshot result and any error marker, save a
copy, reopen and re-check. Risks: timeline focus loss, cloud
autosave/version confusion, dialog precision hidden at small
window sizes. State the risks before [L3] work. Note: Fusion
360 personal/free licences and cloud documents change the
save/export story; confirm the document type before promising
a local file.

## Honest limits

- Smoke status: pending. Fusion 360 and both bridges are absent
  on the authoring machine (checked 2026-12-15). First operator
  run: start add-in, create one box at origin, read back its
  bounding box, export STEP, record the cycle.
- The primary bridge is beta by its own label. Pin a bridge
  version per project and record it in the report.
- The alternate bridge `fusion_execute` grants full API code
  execution. That power is the risk: review scripts before
  execution on shared or production designs.

## References

- Faust Machines. (2026). *fusion360-mcp-server* (MIT, beta).
  https://github.com/faust-machines/fusion360-mcp-server
- Ndoo. (2026). *fusion360-mcp-bridge* (MIT).
  https://github.com/ndoo/fusion360-mcp-bridge
- Autodesk. (2026). *Fusion 360 help / API*.
  https://help.autodesk.com/view/fusion360/ENU/
