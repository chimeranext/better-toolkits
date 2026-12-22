# fieldcraft-solve-fea — protocol

Build and solve a structural or thermal FEA model with the external FieldCraft
binary (`fieldcraft-cli`, CLI scripts or MCP). Upstream:
tangency-labs/fieldcraft (branch `develop`, MIT/Apache-2.0). Neighbours:
`fieldcraft-mesh-hex` (mesh first), `fieldcraft-verify-oracle` (check the
answer). This protocol vendors no FieldCraft code.

## When to use

- The user asks for a FieldCraft FEA: static deflection/stress, natural
  frequencies, buckling load, heat transfer, thermal stress, nonlinear
  (plasticity/rubber) response, implicit transient, or explicit impact.
- A model exists (`.fc`, design, or mesh) and needs material, supports,
  loads and a step.

Do not use for fluid flow (use `fieldcraft-simulate-cfd`) or for meshing
(use `fieldcraft-mesh-hex`).

## Start the tool and confirm the schema

`fieldcraft-cli commands`, `fieldcraft-cli run script.json`,
`fieldcraft-cli mcp` (`docs/mcp.md`; README "Build"). MCP tools:
`execute`, `batch`, `solve` (`analysis`: static, nonlinear, frequency,
buckle, explicit, implicit_dynamic, fluid, heat), `inspect_model`,
`check_model`, `probe`, `reactions`, `show_results`. Run
`list_commands` first — the binary schema beats this protocol.

## Model definition (cite: `docs/features.md` Materials/Sections/Loads & BCs)

### Material (`docs/manual/structural/materials.md`, `material-library.md`)

```json
{"command": "model.material.create", "params": {"name": "Steel",
  "elastic": {"type": "isotropic", "young": 210000, "poisson": 0.3}, "density": 7.85e-9,
  "thermal": {"conductivity": 45, "specific_heat": 4.6e8, "expansion": 1.2e-5, "reference_temperature": 20}}}
{"command": "model.material.plasticity", "params": {"name": "Steel",
  "plastic": {"type": "bilinear", "yield_stress": 250, "hardening_modulus": 1000, "hardening": "isotropic"}}}
{"command": "model.material.library.add", "params": {"entry": "EN10025-S355"}}
```

Numbers are in display units (mm-t-s-N-MPa by default) or carry their own
unit (`"210 GPa"`); the model stores SI. Density is required by frequency,
gravity, transient heat and explicit steps. The cited library (28 entries:
steels, stainless, alloys, aluminium, copper, titanium, fluids) adds an
ordinary editable material with its source; `model.material.library.list`
with a `family` filter browses it. Strength for factor-of-safety post-processing
is separate: `model.material.strength {"yield", "ultimate"}`.

### Section = elements (`docs/manual/structural/elements.md`)

```json
{"command": "model.section.create", "params": {"name": "body", "set": "all", "material": "Steel",
  "kind": {"type": "solid"}, "formulation": {"integration": "full", "incompatible_modes": true}}}
```

Kinds: `solid` (tet4, tet10, wedge6, pyramid5/13, hex8, hex20), `plane_stress`,
`plane_strain`, `generalized_plane_strain`, `axisymmetric` (optional `twist`),
`shell` (MITC tri3/quad4, `thickness`, `offset`, `points`), `axisymmetric_shell`,
`beam` (Timoshenko, or `euler_bernoulli`; profiles rectangle/circle/pipe/i/box/
general), `rod` (truss, `area`). Formulation: `integration` full/reduced,
`incompatible_modes` (hex8/quad4 only), `hybrid: true` (mixed u–p, isotropic
only, for near-incompressible solids). A 2D model is 2D as a whole — never mix
2D and solid sections.

### Supports, loads, contact (`docs/manual/structural/linear-static.md`, `supports.md`, `contact.md`)

```json
{"command": "model.boundary_condition.create", "params": {"name": "clamp", "type": "fixed", "target": {"set": "root"}}}
{"command": "model.load.create", "params": {"name": "push", "type": "pressure", "set": "top", "magnitude": 2}}
{"command": "interaction.contact.pair", "params": {"name": "press", "main": "plate", "secondary": "punch",
  "friction": {"static": 0.3, "kinetic": 0.2, "decay": 10}}}
{"command": "model.check"}
```

Boundary conditions: `fixed`, `displacement`, `symmetry`, temperature.
Loads: `force`, `moment`, `pressure`, `traction`, `gravity`, `body_force`,
`bearing_load`, `hydrostatic_pressure`, `centrifugal`, `pipe_pressure`, plus
heat loads `surface_flux`, `convection`, `radiation`, `heat_source`.
Contact lives in explicit and nonlinear-static steps only:
`interaction.contact.pair` / `.general` / `.find` / `.edit` / `.delete`,
`interaction.rigid_wall` (explicit only); linear analyses refuse contact by
name (`docs/manual/structural/contact.md`). `model.check` names every missing
or bad definition before you solve — run it, and MCP `check_model` gives the
setup checklist with the next command.

## Steps and solves

Create the step, list its BCs/loads (nothing carries over between steps),
then solve. MCP `solve` takes `analysis` + `step` + caps and returns the
result; `solve.run` solves every step in order (`docs/features.md` Steps/Run).

| Analysis | Step procedure | Solve | Manual |
|---|---|---|---|
| Linear static (+ coupled thermal stress) | `{"type": "static"}` (coupled: `coupled_temperature_displacement`) | `solve.static` | `linear-static.md` |
| Nonlinear static | `{"type": "nonlinear_static", "nonlinear_geometry": true, increments/tolerances…, "arc_length"?}` | `solve.nonlinear` | `nonlinear-static.md` |
| Frequency | `{"type": "frequency", "modes": 10, "max_hz": 500}` | `solve.frequency` (`mass`: consistent/lumped) | `frequency.md` |
| Linear buckling | `{"type": "buckle", "modes": 4}` | `solve.buckle` — first load factor × applied loads = critical load | `buckling.md` |
| Heat transfer | `{"type": "heat_transfer"}`; add `"transient": {"end_time", "increment", "theta", "initial_temperature"}` for transient | `solve.heat` | `heat-transfer.md` |
| Implicit dynamics (Newmark/HHT-α) | `{"type": "implicit_dynamic", "end_time", "increment", "hht_alpha", "damping": {"alpha","beta"}}` | `solve.implicit_dynamic` | `implicit-dynamics.md` |
| Explicit dynamics | `{"type": "explicit_dynamic", "end_time", "dt_scale": 0.9, "initial_velocities"?, "rigid_walls"?}` | `solve.explicit` | `explicit-dynamics.md` |
| Harmonic | `{"type": "harmonic", …}` | `solve.harmonic` | `harmonic.md` / `docs/features.md` |

Example (linear static, verbatim shape from `linear-static.md`):

```json
[
  {"command": "model.boundary_condition.create", "params": {"name": "clamp", "type": "fixed", "target": {"set": "root"}}},
  {"command": "model.load.create", "params": {"name": "push", "type": "pressure", "set": "top", "magnitude": 2}},
  {"command": "model.step.create", "params": {"name": "Load", "procedure": {"type": "static"},
    "boundary_conditions": ["clamp"], "loads": ["push"]}},
  {"command": "solve.static", "params": {"step": "Load"}},
  {"command": "solve.probe", "params": {"step": "Load", "set": "top"}}
]
```

Caps on every solve: `max_dofs` (default 6 000 000, lower only),
`max_factor_entries` (default 400 000 000), `threads` 1–256 (changes time,
never the result). Explicit adds `max_output_values`, `max_contact_faces`;
implicit adds `output_interval`/`history_interval`/`history_nodes`.

## Read results

- `solve.probe` — displacement/stress/reaction at nodes, elements or points;
  a mode (`"mode": 1`) or an explicit frame.
- `results.reactions` — reaction sums per set (equilibrium check: reactions
  must balance applied loads).
- `results.contour`, `results.deformed`, `results.modes`, `results.frame`,
  `results.xy`, `results.path`, `solve.history` — fields, deformed shape,
  mode shapes, histories (explicit/implicit energies and contact forces).
- `results.export.vtu`, `results.export.csv` — export for external tools.
- `deck.write` (MCP `write_deck`) — Abaqus/Nastran/LS-DYNA decks; each writer
  refuses by name what it cannot express (`docs/features.md`: heat, coupled
  and implicit-dynamic steps are refused).

## Verification

1. Equilibrium: `results.reactions` total = applied loads (oracle cases pin
   this to <10⁻⁴ %; see `fieldcraft-verify-oracle`).
2. One quantity against theory/benchmark with its tolerance (cantilever tip
   deflection 0.5%; Euler buckling 0.5%; slab conduction exact;
   `docs/oracle.md`).
3. Energy account in dynamics: `solve.history` energies balance (explicit
   oracle bars: <1–2%); deterministic across thread counts.
4. Mesh refinement changes the answer by less than the tolerance before you
   report a peak stress (filleted-bracket oracle: fine mesh within 3%).

## Honest limits (from each manual's Limitations)

- **Linear static** (`linear-static.md`): small displacements, linear
  elasticity; plasticity/damage/hyperelasticity reduce to the elastic solution
  with a warning; contact refused (ties are linear constraints).
- **Nonlinear static** (`nonlinear-static.md`): trusses, shells, beams and
  plane stress refused; Johnson–Cook rate term refused (C≠0); damage/erosion
  act in explicit only; arc-length refuses load paths, temperatures, contact.
- **Frequency** (`frequency.md`): undamped real modes only; no prestress;
  contact refused; density required on every element with mass.
- **Buckling** (`buckling.md`): linearised about the undeformed state;
  trusses/shells/beams refused (no initial-stress stiffness); contact refused.
- **Implicit dynamics** (`implicit-dynamics.md`): linear, elastic, small
  displacement; step loads only (no amplitudes yet); BCs held at zero (no
  prescribed motion/base excitation); steps do not continue each other.
- **Explicit dynamics** (`explicit-dynamics.md`): one-point hex8, full tet4,
  one-point 2D quad4, tri3 and rods only; quadratic elements, hybrid, shells
  and beams refused; every material needs a density.
- **Heat** (`heat-transfer.md`): conduction in solids only (2D/shell/beam/truss
  refused); coupled steps steady and one-way; radiation to surroundings only
  (no view factors/enclosures); deck writers refuse heat steps.
- **Contact** (`contact.md`): refused in linear implicit analyses and in
  arc-length steps; explicit self-contact is face-to-face (edge-to-edge
  crossing is not caught); eroded faces do not join contact.
- **Materials/elements** (`materials.md`, `elements.md`): material axes are the
  global axes (no orientations); shells/beams isotropic linear only; no
  composite layups (M8); PVT behaviour is stored/evaluated but no solver uses
  it yet.
