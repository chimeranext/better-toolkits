# rhino-model-3d — protocol

**Tier: [L2].** Proprietary host (Rhinoceros 3D) driven through a
third-party MCP server over Rhino's in-process Python surface.
The server is not a McNeel product.

## When to use

- The deliverable is a Rhino scene (`.3dm`), a surface/mesh
  package, or geometry that must round-trip through Rhino.
- The user asks to create or inspect curves, surfaces, meshes,
  booleans, layers, blocks, annotations, or views in Rhino.
- A Grasshopper/Python definition must run against a live scene.

Do not use for VisualARQ BIM objects (walls, slabs, IFC objects).
Use `visualarq-coordinate-bim` [L3] for those. Try [L1]
`solidcraft-model-parts` first for a generic parametric solid with
no Rhino deliverable. Neighbours: `modeling-3d`, `dfm`.

## Verified surface (fetched 2026-12-15)

- Primary bridge: `quocvibui/rhino3d-mcp` — pure-Python MCP server,
  MIT, not archived, last push 2026-02-19. README claims 135+
  tools (code execution, geometry creation, surface/curve/mesh
  operations, transforms, booleans, layer/material/group/block
  management, views, annotations, analysis), tested with Rhino 8,
  JSON protocol over TCP sockets. Start pattern per README: run
  the server script inside Rhino 8 (`_-RunPythonScript`), then
  point the MCP client at the Python entry point.
  https://github.com/quocvibui/rhino3d-mcp
- Alternate bridge: `fernandomaytorena/RhinoMCP` — socket server
  inside Rhino's Python editor plus MCP server, Rhino 7/8. It
  states no licence. Do not vendor it; use only with the licence
  question resolved by the user.
- Native API: RhinoCommon and RhinoScriptSyntax. Vendor reference
  fetched 2026-12-15 with HTTP 200
  (developer.rhino3d.com/api/rhinocommon/).

## Operating boundary

- The bridge executes Python inside a live Rhino session. Treat
  every code-execution tool call as arbitrary code in the user's
  application: show or save the script text before execution when
  the user asks for review, and work on a scene copy.
- Discover the live tool list first. Do not guess tool names or
  parameters from this protocol text; the README counts tools but
  this protocol does not enumerate them.
- A missing Rhino install or bridge means stop and report. Never
  claim geometry was created.

## Workflow

1. **Try [L1] first.** Generic solid, no `.3dm` deliverable:
   `solidcraft-model-parts`. Record the choice.
2. **Start Rhino + listener.** Follow the bridge README for the
   installed Rhino version. Confirm the listener banner. List
   the live MCP tools.
3. **Inspect the scene.** Query scene info: units, object count,
   layers. Compute expected bounding boxes, volumes, or curve
   lengths before creation calls.
4. **Build in stages.** Curves/surfaces first, solids and booleans
   second, blocks/materials third. Measure after each stage
   (bounding box, area/volume where the tool surface reports it).
   A boolean that changes no volume has failed, even on success.
5. **Save.** Save to a new `.3dm` path agreed with the user. Keep
   the script text with the task evidence for reproducibility.
6. **Report.** Scene path, Rhino version, bridge name, stages run,
   measured values vs. plan, and any stage that needed a retry.

## GUI fallback ([L3], only after MCP, native CLI, and native API paths are unavailable)

Screenshot-driven viewport work: set the viewport, screenshot,
issue one command, screenshot, measure in the status bar, save a
copy. Risks: command-line focus loss, selection ambiguity in
dense scenes, no script record, and hidden precision in dialogs.
State the risks before [L3] work.

## Honest limits

- Smoke status: pending. Rhino is absent on the authoring machine
  (checked 2026-12-15). First operator run: start the listener,
  create one box at the origin, read back its bounding box, save,
  and record the cycle in the change evidence.
- Code-execution bridges amplify error risk: a bad script can
  corrupt the open scene. Undo exists in Rhino, but a saved bad
  copy does not heal itself. Copies first, always.
- Tool coverage varies by bridge version. The primary bridge is
  young (single-digit stars at fetch time). Prefer the smallest
  call set that completes the stage.

## References

- Bui, Q. (2026). *rhino3d-mcp — MCP server for Rhino 8* (MIT).
  https://github.com/quocvibui/rhino3d-mcp
- Maytorena, F. (2025). *RhinoMCP* (no licence stated).
  https://github.com/fernandomaytorena/RhinoMCP
- McNeel. (2026). *RhinoCommon API reference*.
  https://developer.rhino3d.com/api/rhinocommon/
