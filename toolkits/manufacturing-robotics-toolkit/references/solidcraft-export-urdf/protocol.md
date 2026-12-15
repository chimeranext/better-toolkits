# solidcraft-export-urdf — protocol

Operate the external SolidCraft binary (`solidcraft-cli`, CLI
scripts or MCP) to export a design with components and joints as a
URDF robot description, with per-link STL meshes, mass and inertia,
joint limits and joint dynamics. Upstream:
tangency-labs/solidcraft (branch `main`, MIT OR Apache-2.0). Start
from a passing model built with `solidcraft-model-parts` or upstream
`skills/solidcraft-mechanisms/`. This protocol vendors no SolidCraft
code.

## When to use

- The user asks to export URDF, a robot description, or a model for
  ROS, Gazebo, Isaac Sim, PyBullet or MuJoCo from SolidCraft.
- A jointed assembly must reach a simulator with its masses, limits
  and collision meshes intact.
- An export warning must be explained before the file is trusted.

Do not use for: modelling the parts (see `solidcraft-model-parts`),
MJCF or SDF export (`file.export_mjcf`, `file.export_sdf` in
`docs/features.md` Files panel), or URDF import. URDF import is not
supported upstream (`docs/urdf.md`, Limits).

## Start the tool (cite: `docs/mcp.md`, `docs/building.md`)

```sh
solidcraft-cli commands --id file.export             # schema first
solidcraft-cli mcp --headless --in robot.sc          # headless session
solidcraft-cli mcp                                   # auto: bridged or headless
uvx solidcraft mcp                                   # same server, no install first
```

**Rule: discover the schema first.** Run `solidcraft-cli commands
--id file.export`, MCP `describe_command {id: "file.export"}` or MCP
`find_commands {query: "urdf"}`. The binary schema is authoritative
over the table below (`docs/mcp.md`, Core tools).

## Workflow

### 1. Check the assembly before export (`docs/features.md` Assembly joints and Components panels, `docs/urdf.md` Joints, Tree)

```json
{"command": "joint.list", "params": {}}
{"command": "joint.inspect", "params": {"joint": "Elbow"}}
{"command": "component.list", "params": {}}
```

- Every moving joint needs `effort` and `velocity` values. A joint
  own values come first, then the export parameters in step 2, then
  the defaults. A value that is not a positive number is refused.
- Grounded parts hang on `base_link`. A part no joint reaches is
  exported fixed where it is, with a warning naming it. A joint that
  would close a loop is left out, with a warning, because a URDF is
  a tree.
- Open surfaces draw in the mesh but add no mass and no collision,
  with a warning naming them.

### 2. Set dynamics and mass overrides (`docs/urdf.md` Joint dynamics, Links)

```json
{"command": "joint.dynamics", "params": {"joint": "Elbow", "effort": 40, "velocity": 1.5, "damping": 0.1, "friction": 0.01}}
{"command": "component.physical_override", "params": {"component": "Motor", "mass": 0.8}}
{"command": "body.collision", "params": {"body": "Finger", "shape": "box"}}
```

- `joint.dynamics {joint, index?, effort?, velocity?, damping?,`
  `friction?}` saves simulator values in SI units: effort in N or
  N m, velocity in m/s or rad/s. The joint solver does not use them.
  `damping` and `friction` are written as `<dynamics>` only where
  set.
- `component.physical_override {component, mass?, com?, inertia?}`
  replaces a component own mass values, for a bought motor modelled
  as a block. With only `mass`, the centre of mass stays and the
  inertia scales. The root design cannot take one. Move those
  bodies into a component first.
- Mass and inertia come from measured volume, centroid and material
  density. Bodies in one link combine with the parallel-axis
  theorem. A link with no mass gets a token 1e-6 kg, because Gazebo
  drops massless links and breaks the chain (`docs/urdf.md`).

### 3. Export (`docs/urdf.md` header, Files parameters)

Desktop: **File → Export URDF…**, or **Export URDF with Options**
(`file.export_urdf_options`, from command search).

```json
{"command": "file.export", "params": {"path": "robot.urdf"}}
{"tool": "export", "params": {"path": "robot.urdf", "format": "urdf"}}
```

```sh
solidcraft-cli run script.json --out robot.urdf
solidcraft-cli run robot.json --out robot.urdf --save robot.sc
```

URDF always exports the whole assembly. A `bodies` argument is
refused. The meshes are written first and the `.urdf` last. A write
failure part way names the files already written and the one that
failed. Every path is checked before anything is written, including
against the folders an agent may use.

| Parameter | Default | Meaning |
|---|---|---|
| `mesh_prefix` | none | Text before each mesh file name in the URDF. Empty suits loaders that resolve against the URDF folder. RViz and other ROS tools need `package://<pkg>/meshes/` or an absolute folder. |
| `place_meshes` | false | Also write meshes where `mesh_prefix` points, creating the folder. False writes meshes next to the URDF whatever the prefix says. |
| `mimic` | false | Write `<mimic>` for motion links. False leaves each joint free. |
| `effort` | 1000 | Effort limit for joint values with none saved, in N or N m. |
| `velocity` | 10 | Velocity limit for joint values with none saved, in m/s or rad/s. |
| `quality` | standard | Mesh fidelity on curved faces. Chord tolerance 2e-4 (`standard`), 5e-5 (`fine`) or 1e-5 (`finest`) of body size. |
| `chord` | none | One chord tolerance in mm from 0.001 to 1000, instead of `quality`. |
| `images` | false | Also write each shown decal image as a textured COLLADA visual. |
| `expand_linked` | false | Expand linked sub-assemblies into the tree, with their own links and joints. |
| `pose` | current | `current` or `reference`. A URDF always puts joint origins at zero, so it makes no difference here. |

Export files: `robot-<component>.stl` for the visual mesh, and
`robot-<component>-collision.stl` when the collision shape differs
from the drawn mesh. Binary STLs are in metres. MuJoCo refuses an
STL of more than 200000 triangles, so use `chord` on fine parts
(`docs/urdf.md` Files).

### 4. Read the joint mapping before trusting the file (`docs/urdf.md` Joints)

| SolidCraft joint | URDF |
|---|---|
| Rigid | `fixed` |
| Revolute | `revolute` about z with limits, or `continuous` without |
| Slider | `prismatic` along z |
| Cylindrical | `revolute` z, then `prismatic` z |
| Pin-slot | `prismatic` x, then `revolute` z |
| Planar | `prismatic` x, `prismatic` y, then `revolute` z |
| Ball | `revolute` z, `revolute` y, then `revolute` z |
| Parallel | `prismatic` x, y and z, then `revolute` z |
| Perpendicular, angle, point on plane, point on line, line on plane | `fixed` where it is, with a warning |

- A joint with several values becomes one URDF joint per value.
  Limits are written as `lower <= upper` in radians or metres. A
  sliding step without a limit gets plus or minus 1000 m, with a
  warning, because URDF requires a limit.
- Motion links (gears, racks, screws) are written with
  `mimic: true` as `<mimic>` on the driven joint. A cam, a cycle or
  a driver outside the URDF leaves the driven joint free, with a
  warning naming it.
- A named joint origin marked as a frame (`joint.origin` with
  `export_frame: true`, or `joint.origin_frame`) becomes an empty
  link on a `fixed` joint: a tool tip, a camera or a mount point.

### 5. Verify the exported set (`docs/urdf.md` Files, Links)

1. Parse `robot.urdf` as XML. Fail on a parse error before any
   simulator run. Check that `base_link` is the root, that no link
   and joint share a name, and that names use only `A-Z a-z 0-9 _`.
2. For every mesh filename in the URDF, confirm the file exists at
   the path the prefix resolves to. With `place_meshes: false`, the
   meshes sit next to the URDF even when the prefix names another
   folder. Copy them yourself in that case.
3. For every moving joint, confirm a positive `effort` and
   `velocity`, and `lower <= upper` on revolute and prismatic
   limits. List any joint that fell back to the default 1000 and 10.
4. Confirm every link has positive mass. A token-mass link marks an
   open surface or an empty in-between chain link. Name it.
5. List every export warning and assign it a cause: ungrounded
   part, loop-closing joint dropped, snap point lost, copies fixed
   instead of moving, window-limited sliding step. Do not deliver
   the file with an unassigned warning.
6. Load the file in one named consumer (RViz, Gazebo, PyBullet,
   MuJoCo or yourdfpy) when that consumer is installed. Record the
   consumer and its result. When none is installed, say so.

## Inputs and outputs

- **In:** a `.sc` design with components and joints, opened headless
  or bridged, or built by a command script (`docs/mcp.md`).
- **Out:** one `.urdf` file plus one binary STL per component, and a
  separate collision STL where the collision shape differs. Units
  are metres and kilograms in the files, whatever the model units
  are (`docs/urdf.md`).
- **Names:** links, joints and mesh files share one namespace.
  A name already taken gets `_2`, `_3` and so on. Joint names are
  taken first.

## Honest limits (`docs/urdf.md` end)

- No URDF import. SDF and MJCF exports exist on their own paths.
- Perpendicular, angle and point-on-plane joints export as `fixed`
  with a warning. Their motion cannot be held by a URDF chain.
- A component placed several times moves through its first
  placement only. The other placements are fixed copies, with a
  warning when the copied part has a joint.
- The URDF is written at the current joint values, including moves
  not captured yet. A part the joints place exports where its
  joints put it, with a warning.
- Twin: `solidcraft-cli` is not installed on every machine. If the
  binary is absent, say so and stop. Do not claim an export ran.

## References (APA)

- SolidCraft Team. (2026). *URDF export*.
  https://github.com/tangency-labs/solidcraft/blob/main/docs/urdf.md
- SolidCraft Team. (2026). *Features and command catalogue*.
  https://github.com/tangency-labs/solidcraft/blob/main/docs/features.md
- Robot Operating System. (2026). *URDF XML robot description*.
  https://wiki.ros.org/urdf
