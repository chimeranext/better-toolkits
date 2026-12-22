# autocad-draft-2d — protocol

**Tier: [L2].** Proprietary host (Autodesk AutoCAD or AutoCAD LT)
driven through verified third-party MCP servers over AutoLISP, COM,
or headless DXF generation. The bridges are not Autodesk products.

## When to use

- The deliverable is an AutoCAD drawing (`.dwg` or `.dxf`): plans,
  layouts, details, dimensions, layers, blocks, annotations, or a
  checked revision of an existing drawing.
- The user asks to create, inspect, or modify 2D entities in a live
  AutoCAD session through an agent.

Do not use for a parametric 3D solid deliverable (use [L1]
`solidcraft-model-parts` first, sister branch by slug). When no
AutoCAD deliverable or live AutoCAD session is required, try [L1]
first: `opencadstudio-draft-dwg` (external GPL-3.0 CAD tool operable
by CLI/MCP for DWG/DXF drafting; macro-plan §12.5) or headless DXF
generation through the bridge's own ezdxf backend. Never vendor
OpenCADStudio code, binaries, or assets into this repo (GPL-3.0,
macro-plan §6.4). In-toolkit neighbours: `modeling-3d`,
`cad-cam-handoff`, `tolerances-fits`.

## Verified surface (fetched 2026-12-15)

- Primary bridge: `puran-water/autocad-mcp` — MIT, not archived,
  763 stars, last push 2026-12-06. README states two backends behind
  one API and 8 consolidated MCP stdio tools: `drawing`, `entity`,
  `layer`, `block`, `annotation`, `pid`, `view`, `system`.
  - File IPC backend: Windows 10/11, AutoCAD LT 2024 or newer
    (AutoLISP support added in LT 2024 for Windows; AutoCAD LT for
    Mac does not support AutoLISP), Python 3.10+ Windows native, uv.
    Uses a resident AutoLISP file queue with an isolated document job
    (`system` `operation="job"`: `launch`, `observe`, `attach`); it
    does not type each command or steal foreground focus. The drawing
    must be an existing writable working copy, not already open. A
    build without a matching `native-qualification.json` reports
    `different_build` or `unqualified` and must be qualified on a
    disposable drawing. For an already open session,
    `system.worker prepare` produces a one-use bootstrap SCRIPT
    handoff.
  - ezdxf backend: any platform (Linux, macOS, WSL) for offline DXF
    generation without AutoCAD installed.
  https://github.com/puran-water/autocad-mcp
- Alternate bridge: `U-C4N/Autocad-MCP` (AutoCAD MCP Pro) — MIT,
  not archived, 585 stars, last push 2026-12-11. README states live
  AutoCAD through COM on Windows or headless through ezdxf anywhere;
  v1.8 snapshot lists 258 registered tools, 13 resources, 5 prompt
  templates. Default `DISCOVERY_MODE=search` lists
  `search_tools`, `describe_tool`, `call_tool` plus pinned
  `cad_batch`, `drawing_info`, `entity_list`; `system_about` is the
  runtime authority for the live tool list. README documents
  `system_run_lisp` (COM only, no LISP in headless engine),
  `drawing_open`, `drawing_undo`, `checkpoint_create` and
  `checkpoint_restore`; the tool list at session start is
  authoritative.
  https://github.com/U-C4N/Autocad-MCP
- Native API: AutoCAD AutoLISP and COM automation (both bridges wrap
  these surfaces). Autodesk AutoCAD 2026 help home fetched
  2026-12-15 with HTTP 200 (help.autodesk.com/view/ACD/2026/ENU/).
  The Autodesk developer-network platform page returned HTTP 403 to
  the automated fetch; no claim here relies on that page.

## Operating boundary

- Work on a copy of the drawing. Never overwrite the user's only
  original; keep an explicit revision name for the output.
- Live AutoCAD control is Windows-only for both bridges (File IPC
  needs Windows AutoCAD LT 2024+; COM needs Windows AutoCAD). The
  ezdxf backend edits DXF offline and cannot drive a live AutoCAD
  session or write DWG.
- Discover the live tool list first. Run the bridge discovery entry
  point (`system_about` or `search_tools`/`describe_tool` on the
  COM bridge; `tools/list` plus the `system` tool on the File IPC
  bridge) and record schemas before any mutating call. Do not guess
  tool ids, parameter names, or AutoLISP expressions.
- Missing fonts or startup dialogs block automated runs; resolve them
  deliberately instead of retrying blindly.
- Pin the bridge build per project. The File IPC bridge reports
  loaded and disk hashes through `system.runtime`; record them.

## Workflow

1. **Try [L1] first.** No AutoCAD/DWG deliverable: `opencadstudio-draft-dwg`
   (external GPL-3.0) for DXF/DWG drafting, or `solidcraft-model-parts`
   for a parametric 3D part. State the chosen path.
2. **Start and qualify the bridge.** Follow the bridge README for the
   host OS. For the File IPC backend, start MCP first, then run the
   `system` job `launch` -> `observe` -> `attach` sequence on a
   disposable copy, or use the `system.worker prepare` handoff for an
   already open drawing. Confirm qualification before production work.
3. **Inspect the drawing.** Read drawing metadata, units, extents,
   layer table, and entity counts. For an existing drawing, record
   the baseline entity count per layer before edits.
4. **Plan as numbers.** Write the layer names, coordinates, entity
   types, dimensions, and expected counts before drawing. Compute
   positions from the user's brief or the existing geometry; do not
   place entities by visual guess.
5. **Build in stages.** Layers and styles first, then geometry
   (lines, polylines, circles, arcs, blocks), then annotations and
   dimensions. Read back entity counts and properties after each
   stage. A modification that reports success but changes no target
   entity is a failed step: stop, inspect, and fix the plan.
6. **Save and export.** Write to a new DWG/DXF path (or a new
   revision name). Keep the saved drawing beside the export so the
   result is reproducible.
7. **Verify the file, not the tool reply.** Re-open or parse the
   exported DXF: compare units, extents, layer table, block
   definitions, and entity counts against the plan and the baseline.
   Take one viewport screenshot or rendered preview when useful; the
   picture supports the counts and never replaces them.
8. **Report.** Drawing path, format, bridge and version/hashes,
   stages run, plan vs. measured counts/extents, and verification
   results.

## GUI fallback ([L3], only after MCP, native CLI, and native API paths are unavailable)

Screenshot-driven AutoCAD drafting: one layer or entity operation per
screenshot, read back with `LIST`/properties, save a copy, reopen.
Risks: command-line focus loss, object-snap drift, dynamic-input
precision errors, modal font/plot dialogs, and no programmatic undo
across external edits. State the risks before [L3] work. File
verification in step 7 still applies.

## Honest limits

- Smoke status: pending. AutoCAD, AutoCAD LT, and both bridges are
  absent on the authoring machine (checked 2026-12-15). First operator
  run: open a copy, create one layer, draw a rectangle and a circle,
  add one dimension, read back entity and layer counts, save DXF,
  re-open and compare counts.
- Star counts, tool counts, and version ranges are upstream README
  claims on 2026-12-15, not local measurements.
- AutoCAD LT lacks full AutoCAD automation features; verify the
  specific live tool against the installed edition before promising
  it. Headless ezdxf output is DXF, not live AutoCAD state.
- The COM bridge is an active project whose defaults change between
  releases (README lists switches such as `DISCOVERY_MODE`,
  `LISP_POLICY`, and `JOURNAL_DURABLE`); pin a release per project.

## References

- Puran Water. (2026). *autocad-mcp* (MIT).
  https://github.com/puran-water/autocad-mcp
- U-C4N. (2026). *AutoCAD MCP Pro / Autocad-MCP* (MIT).
  https://github.com/U-C4N/Autocad-MCP
- Autodesk. (2026). *AutoCAD 2026 help*.
  https://help.autodesk.com/view/ACD/2026/ENU/
- HakanSeven12. (2026). *OpenCADStudio* (GPL-3.0, external only).
  https://github.com/HakanSeven12/OpenCADStudio
