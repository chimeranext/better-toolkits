# fieldcraft-mesh-hex — protocol

Operate the external FieldCraft binary (`fieldcraft-cli`, CLI or MCP) to mesh a
CAD body into hex/tet elements, control size locally, and pass the certified
quality gate before a solve. Upstream: tangency-labs/fieldcraft (branch
`develop`, MIT/Apache-2.0). Tool-agnostic neighbour: the `cae` reference skill
in 3d-graphics-cad-toolkit. This protocol vendors no FieldCraft code.

## When to use

- The user asks to hex-mesh or tet-mesh a part for FEA or CFD in FieldCraft.
- A solve is refused for a bad or absent mesh, or `mesh.quality` lists failing
  elements.
- The user asks which mesh method fits a shape (sweepable, mappable, blocky,
  filleted bracket, thin wall).

Do not use for: authoring the CAD body (that is SolidCraft/another CAD tool),
or for a triangle surface with no CAD body — volume meshing refuses it
(`docs/formats/tagged-mesh.md`).

## Start the tool (cite: `docs/mcp.md`, README "Build")

```sh
fieldcraft-cli commands                          # every command + parameter schema
fieldcraft-cli run script.json                   # run a JSON command script
fieldcraft-cli snapshot script.json --out shot.png
fieldcraft-cli mcp                               # MCP server on stdio (headless)
fieldcraft-cli mcp --headless
fieldcraft --control 7070 &                      # optional desktop app, bridged:
fieldcraft-cli mcp --connect 127.0.0.1:7070      # watch the agent work in the app
```

Source-build equivalents: `cargo run -p fieldcraft-cli -- commands|run|snapshot|mcp`
(after `cargo build --release -p fieldcraft-cli`). MCP registration:
`claude mcp add fieldcraft -- /path/to/fieldcraft-cli mcp`. Confine file access
when the agent must stay in one folder:
`fieldcraft-cli mcp --automation-read-root <dir> --automation-write-root <dir>`
(`docs/mcp.md`, "Confining file access"). The roots imply `--headless`;
`--connect` with them is an error.

MCP tools used here: `list_commands` (schema, `requires`), `execute`,
`batch`, `open`, `mesh`, `inspect_model`, `check_model` (`docs/mcp.md`, Tools).
**Rule: run `fieldcraft-cli commands` or MCP `list_commands` first.** The
binary schema is authoritative; the manual tables below can drift.

## Workflow

### 1. Open geometry and inspect (`docs/features.md` Geometry panel)

```json
{"command": "geometry.open", "params": {"path": "bracket.solidcraft", "model": "new"}}
{"command": "geometry.bodies"}
{"command": "geometry.features"}
{"command": "geometry.check"}
```

`geometry.open` reads SolidCraft designs and CAD files (STEP, IGES; FreeCAD
and Rhino in native builds). `{"model": "keep"}` (default) keeps mesh and
definitions on a reopen; `"new"` starts a fresh model. The reply names stale
bodies/sets after an edit. Triangle files (3MF, STL, OBJ, PLY, glTF) enter
with `geometry.import.mesh` as surfaces for display, reference and fluid
obstacles — **never volume-meshed** (`docs/formats/tagged-mesh.md`). A tagged
3MF still needs its CAD file for volume meshing; the mesher refuses the
surface by name and says how to open the CAD instead. Orphan meshes (Gmsh
MSH 4.1, no geometry) enter with `mesh.import.orphan`.

`geometry.check` reports short edges, sliver/small faces and near faces
against the element size, located. `geometry.features` lists, per body, the
SolidCraft features that built it — the input to a mesh plan (step 3).

Sets bind to geometry names (`{body, face}`, edges as `<face>|<face>`), so
they survive remeshing. Create them with `model.set.create` /
`model.set.resolve` (`docs/features.md` Regions).

### 2. Choose the mesher (`docs/features.md` Mesh panel; `docs/mcp.md` mesh tool)

| Shape | Command | Notes |
|---|---|---|
| Any part, quality over element type | `mesh.tet.generate` | tet4 or tet10, refined/smoothed/improved, boundary on B-rep faces, faces tagged |
| Prismatic / sweepable body | Hex Mesh, method extrude/sweep/revolve (`mesh.hex.generate {"method":"sweep"}` etc.) | structured hex8/hex20 |
| Blocky or mappable body | `mesh.hex.generate` with method mapped; `mesh.hex.mapped`, `mesh.block`, `mesh.hex.project` | projection blocking onto the part |
| Part split into cells (partition) | `mesh.cells` (a method per cell) or `mesh.hex.blocks` | conforming across partitions; tet cells join hex cells through pyramids |
| Any part, unstructured all-hex | `mesh.hex.octree` | adaptive grid, boundary layers on sharp edges, untangled |
| Thin-walled solid → shell mesh | `geometry.midsurface` then `mesh.shell` (`{"kind":"quad4"}` for all-quad) | `mesh.shell` meshes surfaces or a solid's skin |

Via MCP the one `mesh` tool wraps these: `method` = `tet`, `hex`,
`hex_sweep`, `hex_mapped`, `hex_blocks`, `hex_extrude`, `cells`, `mirror`,
`block`, `planar`; its reply carries the mesher result plus `model.info` and
`mesh.quality` (`docs/mcp.md`, Tools).

Partition + mirror recipe (`docs/mcp.md`, "Partition, mesh half, mirror"):

```json
{"command": "geometry.datum", "params": {"name": "Sym", "by": {"type": "offset", "plane": "zx", "offset": 0}}}
{"command": "geometry.partition", "params": {"name": "half", "datum": "Sym", "bodies": ["Part"]}}
```

Then mesh one cell (`{"body": "Part/b"}`) or all cells (`mesh` method
`cells`, `{"methods": {"Part/a": "tet"}, "default": "auto"}`), or reflect the
meshed half with `mesh.mirror` (`{"plane": "Sym", "bodies": ["Part/b"]}`).
Alternative: keep the half meshed-symmetric with
`model.boundary_condition.symmetry {"name", "datum"}` and half the load.

Meshing from the feature graph (SolidCraft design):

```json
{"command": "mesh.plan", "params": {"body": "Part"}}
{"command": "mesh.plan.apply", "params": {"plan": "Part-plan"}}
```

The plan reports `all_hex`, `conforming`, smallest scaled Jacobian and
`pending` (what still needs the projection mesher) (`docs/mcp.md`, "Meshing
from the feature graph").

### 3. Seed edges and set local sizes (`docs/mcp.md`, "Edge and face seeds", "Size controls")

```json
{"command": "mesh.seed.edge", "params": {"edges": [{"body": "Part", "edge": "F1|F2"}], "count": 6, "constraint": "exact"}}
{"command": "mesh.seed.face", "params": {"faces": [{"body": "Part", "face": "F3"}], "count": 8}}
{"command": "mesh.size.set", "params": {"name": "fillet", "size": 1.5, "faces": [{"body": "Part", "face": "F4"}]}}
{"command": "mesh.size.growth", "params": {"rate": 0.3}}
{"command": "mesh.size.global", "params": {"size": 4}}
```

- Seed an edge when its count matters: ≥2–3 elements through a bending
  thickness, a count/size round a hole or fillet (bias toward the stress
  raiser). `constraint`: `exact` keeps the count, `min` keeps at least it,
  `free` is a goal. Exact conflicts are refused by name.
- `mesh.size.set` takes `faces`, `bodies`, a `box` or a `sphere`; every
  mesher honours it (size at a point = smallest of command size and control
  size + growth × distance). Growth rate default 0.3 (range 0.05–2).
- Inspect/clear: `mesh.seed.list`, `mesh.seed.clear`, `mesh.size.list`,
  `mesh.size.clear`. Seeds and controls are saved with the model and must
  resolve after a remesh (`stale` marks a seed whose face/edge is gone).

### 4. Quality gate — do not solve past it (`docs/features.md` Check panel)

```json
{"command": "mesh.quality"}
{"command": "mesh.quality.mark"}
{"command": "mesh.verify", "params": {"set": "all"}}
{"command": "mesh.check.duplicates"}
```

`mesh.quality` gives per-element metrics and the certified validity check;
failing elements are listed. `mesh.quality.mark` stores them as a set.
`mesh.verify` checks one set. `mesh.check.duplicates` finds coincident nodes
and cracks without changing anything. Repair options: `mesh.node.merge`,
`mesh.renumber`, `mesh.node.relax` (around the worst element:
`{"around_element": n}`, or center/radius, nodes, elements or a set;
`docs/mcp.md`, "Relaxing a few bad elements"), `mesh.mirror`,
`geometry.defeature` / `geometry.face.absorb` for sliver faces before meshing.

## Inputs and outputs

- **In:** CAD/design file (SolidCraft `.solidcraft`/`.sc`, STEP, IGES, and in
  native builds FreeCAD/Rhino files) via `geometry.open`; triangle surface via
  `geometry.import.mesh` (display/obstacle only); orphan MSH 4.1 via
  `mesh.import.orphan` (`docs/features.md`; `docs/mcp.md` `open` tool;
  `docs/formats/tagged-mesh.md`). Test parts with known volumes ship upstream:
  `docs/recipes/meshing/README.md` (p1–p9 SolidCraft designs).
- **Out:** the mesh inside the model; save with `file.save` / MCP `save` to a
  `.fc` package (`docs/formats/fieldcraft.md`); export a Netgen VOL for
  linear tet4/hex8 meshes (`docs/formats/vol.md`,
  `docs/recipes/netgen-mesh-export.md`). Script form: a JSON command list run
  by `fieldcraft-cli run script.json` (the `.fc` journal is exactly that
  list). Units: commands take display units (`model.units`), the model stores
  SI (`docs/formats/fieldcraft.md`).

## Verification

1. `mesh.quality`: zero elements fail the certified check (`mesh.verify` on
   the solved set as well).
2. Volume sanity: mesh volume vs the CAD/design volume (recipes in
   `docs/recipes/meshing/README.md` state exact mm³ per part, e.g. p1
   27,000 mm³; oracle mesh invariants in `docs/oracle.md`, e.g. `cdt-cylinder`
   volume within 0.25%, zero Jacobian failures).
3. Determinism: results never depend on thread count (`docs/features.md`
   header area / solver manuals); rerun and compare counts.
4. End-to-end: hand the mesh to `fieldcraft-solve-fea` and check one oracle
   quantity with `fieldcraft-verify-oracle` (e.g. cantilever tip deflection,
   tolerance 0.5%).

## Honest limits (`docs/features.md` Mesh panel, "coming soon" rows)

- Not yet: Loft Hex and Decompose (M5), Hex-Dominant and Polycube (M6),
  Quad Faces (M5), quadratic second-order elements (M2), curvature seed (M2),
  quad-dominant surface mesh (M8), Smooth / Untangle / Layers / Remesh Region
  (M6). A "coming soon" capability is shown greyed upstream; do not promise it.
- A triangle mesh (STL/OBJ/PLY/glTF, even face-tagged 3MF) is never
  volume-meshed — open the CAD file (`docs/formats/tagged-mesh.md`).
- Structured hex needs a sweepable/mappable/block topology or a partition;
  otherwise use tet or octree hex. The mesher refuses with a named reason
  rather than emitting an invalid mesh — treat a refusal as a design/
  partition task, not a retry with a bigger size.
- Twin: `fieldcraft-cli` is not installed on every machine. If the binary is
  absent, say so and stop; do not claim a mesh was generated.
