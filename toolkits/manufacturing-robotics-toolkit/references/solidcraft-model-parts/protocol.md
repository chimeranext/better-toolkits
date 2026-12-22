# solidcraft-model-parts — protocol

Operate the external SolidCraft binary (`solidcraft-cli`, CLI scripts
or MCP) to model a parametric part, verify each stage against numbers
computed before the build, and save or export only a passing design.
Upstream: tangency-labs/solidcraft (branch `main`, MIT OR
Apache-2.0). Tool-agnostic neighbours: `modeling-3d` (part and
assembly structure), `dfm` (manufacturability) and
`tolerances-fits` in this toolkit. This protocol vendors no
SolidCraft code.

## When to use

- The user asks to model a new part in SolidCraft: a plate, bracket,
  flange, enclosure, boss pattern or similar solid.
- The user asks to change a size, move a cut or add a feature in an
  existing `.sc` design without rebuilding it.
- A feature fails after a parameter change and the cause must be
  found in the timeline.

Do not use for: sheet metal authoring (upstream
`skills/solidcraft-sheetmetal/`, cited in `skills/README.md`),
assembly joints and motion (see `solidcraft-export-urdf` for the
export half, and upstream `skills/solidcraft-mechanisms/` for
building them), rendering, or plugin authoring.

## Start the tool (cite: `docs/mcp.md`, `docs/building.md`, `docs/scripts.md`)

```sh
solidcraft-cli commands                              # command registry
solidcraft-cli commands --id solid.extrude           # one command, with schema
solidcraft-cli run script.json --out part.step       # script, then export
solidcraft-cli run script.json --save plate.sc       # script, then save design
solidcraft-cli eval script.json                      # build and measure, write nothing
solidcraft-cli snapshot script.json --out shot.png   # build and render
solidcraft-cli mcp                                   # MCP server on stdio
solidcraft-cli mcp --headless                        # in-process, no window
solidcraft-cli mcp --headless --in plate.sc          # headless, from a design
solidcraft-cli mcp --connect 127.0.0.1:7878          # bridged to a running app
uvx solidcraft mcp                                   # same server, no install first
solidcraft-cli skill solidcraft-modeling reference.md  # upstream skill reference
```

Source build: `cargo build --locked --release -p solidcraft-cli`,
then `cargo run --release -p solidcraft-cli -- commands`
(`docs/building.md`). MCP registration for an external agent:
`claude mcp add solidcraft -- uvx solidcraft mcp` (`docs/mcp.md`).

MCP tools used here: `find_commands`, `call_command`, `batch`,
`measure`, `inspect_design`, `body_topology`, `screenshot`,
`skill_reference` by default, plus `list_commands`,
`describe_command`, `execute`, `new_design`, `open`, `save` and
`export` under `--all-tools` (`docs/mcp.md`, Tools and Core tools).

**Rule: discover the schema first.** Run `solidcraft-cli commands`,
MCP `find_commands {query}` or MCP `describe_command {id}` before a
command you have not used in this session. The binary schema is
authoritative. The unfiltered catalogue is over 100 KB, so filter on
a distinctive word (`docs/mcp.md`, Core tools).

**Rule: read the upstream skill before the first build.** Call MCP
`skill_reference {"skill": "solidcraft-modeling"}` in an MCP
session, or run `solidcraft-cli skill solidcraft-modeling
reference.md` from a shell (`skills/README.md`, `docs/mcp.md`).

## Workflow

### 1. Inspect, then plan as numbers (`docs/mcp.md`, upstream `skills/solidcraft-modeling/SKILL.md`)

```json
{"tool": "inspect_design", "params": {"measure": false, "sketches": false}}
```

- If the design has timeline features, ask before `file.new` or
  `doc.open`, because both discard unsaved work. The server
  instructions end with `Backend: connected to the SolidCraft app`
  when bridged, and `Backend: headless` otherwise (`docs/mcp.md`).
- Write the plan before the first build call:
  - parameters, with units and expressions
  - placement, centred on the origin so patterns and mirrors work
    from the planes
  - every feature, with the world point for each edge or face pick
  - checks with expected numbers: bounding box, hole diameter and
    positions, wall thickness, volume from a hand formula
- A cut or hole that changes no body has missed, even when the call
  reports success (upstream `skills/solidcraft-modeling/SKILL.md`).

### 2. Parameters first (`docs/features.md` `parameters.*` panel)

```json
{"command": "parameters.add", "params": {"name": "L", "expression": "80 mm"}}
{"command": "parameters.add", "params": {"name": "W", "expression": "50 mm"}}
{"command": "parameters.add", "params": {"name": "T", "expression": "6 mm"}}
{"command": "parameters.change", "params": {"name": "L", "expression": "120 mm"}}
```

Positions that must follow a parameter come from sketch dimensions
to `"origin"` with expression values, or from expression fields such
as a cylinder `base`. A plain number never follows a parameter
(upstream `skills/solidcraft-modeling/SKILL.md`). One change goes
through `call_command`; several changes go in one `batch`.

### 3. Sketch, then feature, in batches (`docs/features.md` Sketch and Solid modelling panels, `docs/scripts.md`)

Script shape: `{"commands": [{"command": ..., "params": ...}]}`,
run with `solidcraft-cli run script.json` (`docs/scripts.md`).

```json
{"command": "sketch.create", "params": {"plane": "XY", "name": "PlateSketch"}}
{"command": "sketch.draw.dimensioned", "params": {"command": "sketch.rectangle.center", "params": {"center": [0, 0], "corner": [40, 25]}, "dimensions": {"width": "L", "height": "W"}}}
{"command": "sketch.finish", "params": {}}
{"command": "solid.extrude", "params": {"distance": "T", "name": "Plate"}}
```

- One `batch` per stage: parameters and first feature, then fillets
  and shell, then holes, cuts and patterns. A batch is
  all-or-nothing. On failure read `failed.index` and
  `failed.error`, fix that step only, and send the batch again.
- Primitives for quick blocking: `solid.box`
  `{length, width, height}`, `solid.cylinder`
  `{radius or diameter, height}`, `solid.cone`. Pass `body_name` so
  later commands can name the body. Automatic names such as `Body1`
  are not stable references when features are inserted before them
  (`docs/book/src/guide/mcp.md`).
- Fillet outside edges before shell, so the shell follows the
  fillets. Two exceptions: an edge of the face the shell removes,
  and a fillet between two curved faces. See upstream
  `skills/solidcraft-modeling/SKILL.md`, Order.
- Edge picks snap to the nearest edge. A pick farther than 5% of
  the body size from every edge is refused. Compute the exact pick
  point from the geometry. One pick on a tangent chain fillets or
  chamfers the whole chain.

### 4. Holes, patterns and mirrors (`docs/features.md` Solid modelling panel)

```json
{"command": "solid.hole", "params": {"sketch": "HolePts", "diameter": 3.4, "type": "counterbore", "cb_diameter": 6.5, "cb_depth": 3.3, "name": "Hole"}}
{"command": "solid.pattern.rectangular", "params": {"features": ["Hole"], "dir1": [-1, 0, 0], "count1": 2, "spacing1": "L - 2*inset", "dir2": [0, -1, 0], "count2": 2, "spacing2": "W - 2*inset", "name": "Holes"}}
{"command": "solid.fillet", "params": {"edges": [[40, 25, 3], [-40, 25, 3], [40, -25, 3], [-40, -25, 3]], "radius": 5, "name": "Corners"}}
```

- `solid.hole` takes a `position` on a face or a `sketch`, plus
  `diameter`. Types include simple, drilled, counterbore and
  countersink. A clearance hole for an M6 screw is planned at 6.4 to
  6.6 mm, not at 6.0 mm (upstream `skills/solidcraft-modeling/SKILL.md`).
- Patterns: `solid.pattern.rectangular`, `solid.pattern.circular`
  and `solid.pattern.path` take expression spacing and full
  parameter counts, for example `parameters.add {"name": "n",`
  `"expression": "6", "unit": ""}` then `"count": "n"`.
- `solid.mirror` takes `XY`, `XZ` or `YZ`, a construction plane, or
  `{origin, normal}`. A mirror or pattern feature cannot be
  mirrored or patterned again. Mirror the finished body instead.
- A primitive cut that touches curved faces can fail. Use a sketch
  profile with `solid.extrude` and `operation: "cut"` instead.

### 5. Change an existing design by parameter (`docs/features.md` Timeline and `parameters.*` panels, upstream `skills/solidcraft-editing/SKILL.md`)

```json
{"command": "parameters.list", "params": {"filter": "feature"}}
{"command": "parameters.change", "params": {"name": "d9", "expression": "8 mm"}}
{"command": "timeline.inspect", "params": {"feature": "Cylinder1"}}
{"command": "timeline.edit", "params": {"feature": "Cylinder1", "set": {"radius": "4 mm"}}}
{"command": "timeline.dependents", "params": {"feature": "Plate"}}
```

- Map the design first: `inspect_design`, then `parameters.list`
  with `filter: "feature"` lists every feature input such as `d9`.
  Do not walk the timeline one feature at a time.
- A number change is a `parameters.change`. To make a fixed value
  parametric, add a user parameter first, then set each input to an
  expression of it.
- Before a delete, run `timeline.dependents`. Before a risky or
  multi-step edit, take `edit.checkpoint` in its own call. Restore
  with `edit.restore_checkpoint {checkpoint}`.
- After `timeline.edit`, `timeline.suppress` or `sketch.finish`,
  check the reply for `failing*` entries. Each entry names a feature
  that previously built and now fails.

### 6. Save and export (`docs/features.md` Files panel)

```json
{"command": "file.save", "params": {"path": "plate.sc"}}
{"command": "file.export", "params": {"path": "plate.step"}}
```

- `file.save` writes `.sc`. Older `.solidcraft` files still open.
- `file.export` writes STEP for CAD exchange, 3MF or STL for
  printing, or URDF for robot simulators. URDF is the whole
  assembly and refuses a `bodies` list. See
  `solidcraft-export-urdf` in this toolkit.
- From a script: `solidcraft-cli run plate.json --out plate.step
  --save plate.sc`. A step that fails stops the run, writes
  nothing, and exits 1 (`docs/scripts.md`).

## Inputs and outputs

- **In:** a new plan as parameters, or an existing design with
  `doc.open`, MCP `open`, or `solidcraft-cli mcp --in <file.sc>`
  (`docs/features.md` Documents panel, `docs/mcp.md`).
- **Out:** `.sc` design with the parametric timeline, plus exports
  in STEP, IGES, 3MF, STL, OBJ or glTF (`docs/capabilities.md`
  Files). Mesh bodies import and export, but solid features need
  B-rep bodies.
- **Units:** model lengths in millimetres. Expressions carry units,
  for example `"2 * width + 5 mm"` (`docs/capabilities.md`).

## Verification

1. **Measure against the plan.** Run MCP `measure {}` or
   `inspect.measure` after each stage. Analytic and measured
   volumes agree to about 0.001 to 0.01% on simple parts. Compare
   the logical `faces` count, not the larger `kernel.faces` count
   (upstream `skills/solidcraft-modeling/reference.md`, Reading
   `measure`).
2. **Fit.** For a part of two or more bodies, run
   `inspect.interference {}` before save or screenshot. A result
   with non-empty `unchecked`, `budget_exceeded: true` or
   `truncated: true` is incomplete and does not clear the bodies.
3. **Timeline health.** `inspect_design {"measure": false,`
   `"sketches": false}` shows each feature `error` and `warning`.
   Every entry must be null before export.
4. **Parameter test.** Change one driving parameter with
   `set_parameter` or `parameters.change`, expect `errors: []`,
   then measure again. The bounding box and centre of mass must
   move by the computed amounts. `check_parameters` tries values
   and puts the design back.
5. **Final look.** One `screenshot {"source": "model", "view":`
   `"iso", "width": 480, "height": 320}`, plus a top view for
   interior features. A picture supports the numbers. It does not
   replace them.

## Honest limits

- Status at fetch time: **early but usable for simple parts.** 75 of
  76 public reference parts match their analytic or FreeCAD-computed
  volume, area, centre of mass and bounding box. The other one is a
  tracked bug. The checks do not establish complete geometric or
  workflow equivalence (`docs/capabilities.md` header).
- A cut that misses reports success. Only the stage checks count.
- `file.save` to a new path still replaces any file at that path.
  Pick a new name for a copy (upstream
  `skills/solidcraft-editing/SKILL.md`, Save).
- Twin: `solidcraft-cli` is not installed on every machine. If the
  binary is absent, say so and stop. Do not claim a part was built.

## References (APA)

- SolidCraft Team. (2026). *SolidCraft — open-source parametric 3D
  CAD*. https://github.com/tangency-labs/solidcraft
- SolidCraft Team. (2026). *Features and command catalogue*.
  https://github.com/tangency-labs/solidcraft/blob/main/docs/features.md
- SolidCraft Team. (2026). *SolidCraft and AI agents (MCP)*.
  https://github.com/tangency-labs/solidcraft/blob/main/docs/mcp.md
