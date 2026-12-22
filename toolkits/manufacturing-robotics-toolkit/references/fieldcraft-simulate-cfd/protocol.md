# fieldcraft-simulate-cfd — protocol

Build and solve a fluid step with the external FieldCraft binary
(`fieldcraft-cli`, CLI scripts or MCP): lattice-Boltzmann (D3Q19) flow on a
uniform Cartesian grid, or finite-volume flow on a body-fitted hex/wedge
mesh. Upstream: tangency-labs/fieldcraft (branch `develop`,
MIT/Apache-2.0). Neighbours: `fieldcraft-mesh-hex` (finite-volume mesh),
`fieldcraft-verify-oracle` (check drag/lift/profile against a benchmark).
This protocol vendors no FieldCraft code.

## When to use

- The user asks for CFD in FieldCraft: flow past a body, channel flow,
  pressure drop, drag/lift, a filling/free-surface case.
- Choose the surface first: **lattice-Boltzmann** for a box with obstacles
  and no body-fitted mesh; **finite-volume** when wall layers need a
  body-fitted mesh (`docs/manual/fluid/finite-volume-analysis.md`).

## Start the tool and confirm the schema

`fieldcraft-cli commands`, `fieldcraft-cli run script.json`,
`fieldcraft-cli mcp` (`docs/mcp.md`). MCP: `execute`, `solve`
(`analysis: "fluid"`), `probe`, `show_results`. Run `list_commands`
first — the binary schema beats this protocol. Units: set SI for fluid
work (`model.units {"system": "m-kg-s-N-Pa"}`); commands take display
units, the model stores SI.

## Path A — Lattice-Boltzmann (cite: `docs/manual/fluid/lattice-boltzmann.md`)

```json
[
  {"command": "model.units", "params": {"system": "m-kg-s-N-Pa"}},
  {"command": "model.material.create", "params": {"name": "Air", "density": 1.2,
    "fluid": {"type": "newtonian", "viscosity": 1.8e-5}}},
  {"command": "model.fluid_domain.create", "params": {"name": "Flow", "material": "Air",
    "min": [0, 0, 0], "max": [0.24, 0.12, 0.1], "spacing": 0.0025,
    "faces": {"x_min": {"type": "velocity", "velocity": [0.025, 0, 0]},
              "x_max": {"type": "pressure", "pressure": 0}},
    "obstacles": ["Body1"]}},
  {"command": "model.step.create", "params": {"name": "Run", "procedure":
    {"type": "fluid", "domain": "Flow", "end_time": 16, "frames": 10}}},
  {"command": "solve.fluid", "params": {"step": "Run", "backend": "cpu"}}
]
```

Domain rules (`model.fluid_domain.create`): every box extent must be a
whole number of `spacing` cells (1 to 2²⁰ per side); material needs
`density` + `fluid {"type": "newtonian", "viscosity": μ}` (ν = μ/ρ₀);
obstacles are design bodies or imported surfaces (≤1000), not fluid
cells; optional `surfaces` (named-face moving walls), `initial_velocity`,
`acceleration` (gravity/driving force), `thermal`, `porous`/`fans`,
`baffles`, `free_surface` (Path C).

Step rules (`procedure {"type": "fluid"}`): exactly one of `end_time` /
`steps`; `time_step` automatic by default (the manual's worked air box,
96×48×40 cells, gets Δt = 5 ms, τ⁺ = 0.536); `collision`: `"trt"`
(default), `"regularized"`, `"mrt"`, `"hrr"`; `walls`: `"halfway"`
(default, staircase, mass-conservative), `"interpolated"`,
`"interpolated_quadratic"` (curved bodies, second order, not mass
conservative; keep τ⁺ ≤ 1); `frames` 1–1000; `steady` stop rule;
`turbulence` (below). `solve.fluid` params: `step`, `backend`
`"cpu"` (double precision, same result everywhere) or `"gpu"` (device
from `FIELDCRAFT_GPU`, single precision, deterministic per device).

### Boundary conditions (`docs/manual/fluid/boundary-conditions.md`)

One condition per face via `model.fluid_domain.boundary {"domain", "at",
"condition"}` or inside `faces`/`surfaces` at create/edit time. `at` is a
box face (`x_min`…`z_max`) or an obstacle face `{"body", "face"}`.

| `condition.type` | Where | Meaning |
|---|---|---|
| `wall` | box, obstacle | No-slip wall at rest (the default everywhere) |
| `moving_wall` | box, obstacle | No-slip wall sliding with `velocity`; obstacle bodies do not move |
| `slip`, `symmetry` | box only | Frictionless wall / symmetry plane (no heat through it) |
| `velocity` | box | Inlet/outlet; `profile: "parabolic"` gives fully developed flow; `inlet_ramp` raises a start from rest |
| `pressure` | box | `outflow`: `"uniform"` (default), `"convective"`, `"characteristic"` (`sigma` 0–1, default 0.25; one face, CPU only, no checkpoints) |
| `periodic` | box | Opposite face must be periodic too |

Obstacle faces take only `wall`/`moving_wall`. An inlet/outlet face needs
≥2 cells across it. Inlets and outlets reflect pressure waves — there are
no absorbing layers; ramp inlets from rest and prefer `convective` or
`characteristic` where a wake leaves downstream.

### Turbulence and LES (`docs/manual/fluid/turbulence.md`, `les.md`)

```json
{"command": "model.step.create", "params": {"name": "Flow", "procedure": {
  "type": "fluid", "domain": "Channel", "end_time": 2.0,
  "collision": "regularized",
  "turbulence": {"type": "smagorinsky", "constant": 0.1, "prandtl": 0.9, "van_driest": 26}}}}
```

- `turbulence.type`: `"smagorinsky"` (C ≤ 0.5, 0.1–0.2 usual),
  `"vreman"` (`constant` 0.18 typical; `van_driest` refused with it), or
  `"spalart_allmaras"` (RANS; `inflow_ratio` default 3, no `constant`).
  `prandtl` 0.1–10 (default 0.9) matters only with heat.
- Wall treatments: `van_driest` (A⁺ = 26, Smagorinsky only) or
  `wall_model`: `"musker"` (Malaspinas & Sagaut 2014) or
  `"spalding_bounce"` (Han, Ooka & Kikumoto 2021). Do not combine
  `van_driest` with the Musker model.
- **Honest LES limit** (`les.md`, Limitations): *no wall model passes yet*.
  At Re_τ 1000 the Musker model carries 51–74% too little drag and the
  Spalding bounce 46–49% too little (regularized/hybrid collisions);
  the papers' MRT runs are void because MRT is refused below
  τ⁺ = 0.50354, where wall-modelled grids sit — the examples therefore
  use `collision: "hrr"`. `"spalding_bounce_halfway"` is disabled:
  files preserve it, solves refuse it at setup. Wall models assume an
  attached equilibrium boundary layer, smooth walls, no wall heat-flux
  model. Report wall-modelled drag as unvalidated, or resolve the wall.

## Path B — Finite-volume regions (`docs/manual/fluid/finite-volume-analysis.md`; solver `finite-volume.md`)

```json
[
  {"command": "model.material.library.add", "params": {"entry": "air"}},
  {"command": "model.fluid_region.create", "params": {"name": "Wake", "material": "air",
    "boundaries": [
      {"faces": [{"body": "Air", "face": "F1:-x"}], "condition": {"type": "inflow", "velocity": [0.15, 0, 0], "gust": 0.05}},
      {"faces": [{"body": "Air", "face": "F1:+x"}], "condition": {"type": "outflow", "pressure": 0}}]}},
  {"command": "model.step.create", "params": {"name": "Flow",
    "procedure": {"type": "fluid_fv", "domain": "Wake", "end_time": 10, "frames": 50}}},
  {"command": "model.fluid_region.check", "params": {"step": "Flow"}},
  {"command": "solve.fluid", "params": {"step": "Flow"}},
  {"command": "results.fluid.forces", "params": {"step": "Flow"}}
]
```

Workflow: mesh the flow region with hex/wedges (`mesh.hex.blocks`, O-grid
round an obstacle, edge seeds set wall spacing — see
`fieldcraft-mesh-hex`); name the fluid region (`model.fluid_region.create`
with boundary rows; unnamed faces are walls at rest; a face in two rows is
refused); run `model.fluid_region.check` (ok/warn/error per row); create
the `fluid_fv` step; solve with `solve.fluid` (GPU preferred in the app,
CPU is the reference); read `results.fluid.forces` (drag, lift, Strouhal),
fields, histories and probes. Conditions: `wall`, `moving_wall`,
`rotating_wall`, `inflow` (velocity, optional start-up/gust), `outflow`
(pressure). Region fields: `bodies` (default every hex8/wedge6),
`periodic` pairs (≤3 explicit), `depth` auto (one-cell-deep mesh = 2D) or
`three_dimensional`, `mach` 0 < Ma ≤ 0.3 (default 0.01, error O(Ma²)).

## Path C — Free surface (`docs/manual/fluid/free-surface.md`)

Add `"free_surface": {"liquid": [{"min": […], "max": […]}, …]}` to
`model.fluid_domain.create`: liquid starts in those regions (cells whose
centres they contain), gas elsewhere. Probe the surface with
`solve.probe`: `{"line": {…, "field": "fill"}}`, `{"front": {"axis": "x",
"at": [[…], …]}}` (extent and arrival times), `{"depth": {"axis": "z",
"at": […]}, "frame": k}` (wave-gauge depth). `solve.fluid` replies with
`initial_mass`, `mass`, `injected`, `mass_error` (round-off ≈10⁻¹³ when
well), `fill`, and liquid/interface/gas cell counts.

## Inputs and outputs

- **In:** design bodies / imported triangle surfaces as obstacles; a
  Newtonian material (density + viscosity); for finite-volume, a hex/wedge
  mesh of the flow region (`fieldcraft-mesh-hex`). Results store: Zarr v3
  subset in the `.fc` package or a folder store (`docs/formats/results.md`,
  `docs/formats/fieldcraft.md`).
- **Out:** solved frames in the model (save with `file.save`); probes via
  `solve.probe`; forces via `results.fluid.forces` (finite-volume) or the
  `solve.fluid` reply (lattice); slices/streamlines via `results.slice` /
  `results.streamlines`; `results.export.vtu` / `.csv` where supported.

## Verification

1. Analytic profiles: plane Poiseuille/Couette, Taylor–Green decay
   (second order; `lattice-boltzmann.md` Verification table).
2. Benchmarks: lid-driven cavity Re 100 (Ghia et al.), Schäfer–Turek
   cylinder 2D-1/2D-2 (finite-volume; note the recorded known misses on
   coarse grids), natural-convection `de-vahl-davis-ra1e3…ra1e6` —
   all via `fieldcraft-verify-oracle`.
3. Global balances: mass error in the `solve.fluid` reply (free surface);
   driving force = wall force at steady state (pipe/cylinder cases).
4. Wall placement: curved bodies need `walls: "interpolated"` — halfway
   walls on a circular cylinder at Re 3900 carried 13% more drag
   (`turbulence.md` Limitations). Check τ⁺ ≤ 1 for interpolated walls.
5. Grid study before reporting drag: refine `spacing` (lattice) or the
   mesh (finite-volume) until the quantity moves less than its tolerance.

## Honest limits

- **Lattice** (`lattice-boltzmann.md`): one uniform grid, no local
  refinement; weakly compressible (error grows as Ma²); Newtonian only;
  obstacles do not move (a moving wall is tangential motion of a fixed
  surface); uniform pressure outlet distorts the last cell layer;
  `results.export.vtu` does **not** export lattice fluid steps yet.
- **Boundary conditions** (`boundary-conditions.md`): slip/symmetry are
  box faces only; interpolated walls are refused with a wall model or a
  free surface; characteristic outlet is partially, not fully,
  non-reflecting (CPU only, one face, no checkpoints); no absorbing
  layers anywhere.
- **Finite-volume** (`finite-volume.md`): laminar and wall-resolved —
  no turbulence model, subgrid model or wall function in the FV solver;
  receiver-port coupling to the lattice is not reached from a command
  yet; GPU zone refuses receiver ports and mixed start-up ramps; a
  grid-scale pressure noise in cylinder lift on open domains is open
  (#1344) and untested.
- **LES wall models** (`les.md`): no wall model passes yet (drag 46–74%
  too low at Re_τ 1000); equilibrium attached layers, smooth walls only;
  no wall heat-flux model.
- **Free surface** (`free-surface.md`): pressure faces, heat, turbulence,
  porous/fans and the GPU backend are refused; no outlets (nothing
  leaves the box); surface tension is not modelled; the viewport does
  not draw the surface yet (use `results.slice`).
