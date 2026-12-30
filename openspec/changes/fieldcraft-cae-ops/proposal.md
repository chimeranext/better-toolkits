# Proposal: fieldcraft-cae-ops

## Why

The manufacturing-robotics toolkit holds tool-agnostic CAE reference
material. The `cae` reference skill in the 3d-graphics-cad toolkit
(`toolkits/3d-graphics-cad-toolkit/skills/cae/SKILL.md` plus
`references/cae/protocol.md`) names Ansys, COMSOL, OpenFOAM and
CalculiX, but gives no command surface an agent can operate.

FieldCraft (tangency-labs/fieldcraft, MIT/Apache-2.0, branch
`develop`) is a Rust CAE application that runs one command catalogue
from the desktop app, the CLI (`fieldcraft-cli`), JSON scripts and an
MCP server (`fieldcraft-cli mcp`). The MACRO-PLAN (§2 [CAE], §5 Fase
2B, §12.2) assigns four operation skills to this family in the
manufacturing-robotics toolkit. No such skill exists on `dev` yet.

This change adds the four operation skills. Mode: **operate** the
external binary/CLI/MCP. This change does not vendor FieldCraft code
or assets.

## What Changes

- Add OpenSpec change `fieldcraft-cae-ops` (this folder; proposal,
  design, tasks, delta spec and evidence).
- Add four thin SKILL.md shims (SSS shape) under
  `toolkits/manufacturing-robotics-toolkit/skills/`:
  - `fieldcraft-mesh-hex` — hex/tet meshing of a CAD body.
  - `fieldcraft-solve-fea` — structural and thermal FEA steps.
  - `fieldcraft-simulate-cfd` — lattice-Boltzmann and finite-volume
    fluid steps.
  - `fieldcraft-verify-oracle` — closed-form and benchmark checks
    from the upstream V&V oracle.
- Add one substantive protocol per skill under
  `toolkits/manufacturing-robotics-toolkit/references/<skill>/protocol.md`.
  Each protocol states when to use the skill, the real CLI/MCP
  commands with the upstream `docs/` path cited, inputs/outputs,
  verification, and honest limits.
- Out of scope (controller integrates): the toolkit `package.json`
  skills catalog, the root `marketplace.json`, and any version bump.

## Capabilities

### New Capabilities

- `fieldcraft-cae-ops`: operation skills for the external FieldCraft
  CAE binary/CLI/MCP — meshing, FEA solve, CFD solve, and oracle
  verification — in the manufacturing-robotics toolkit.

### Modified Capabilities

- None. The existing `cae` reference skill in
  3d-graphics-cad-toolkit stays unchanged; the new protocols name it
  as the tool-agnostic neighbour, not a replacement.

## Impact

- Code/docs: 4 new shim folders, 4 new protocol folders, and this
  OpenSpec change. No existing file is edited by this change.
- Runtime: no new dependency enters the repo. The skills require a
  locally installed `fieldcraft-cli` (release package, Nix, or a
  source build: `cargo build --release -p fieldcraft-cli`). On the
  authoring machine the binary is **not** installed, so the smoke
  run is recorded as pending in the evidence, never as done.
- Licence: FieldCraft is MIT/Apache-2.0. This change copies no
  upstream code or text beyond short command/parameter citations,
  which the repo licence rule permits with attribution. Each
  protocol cites the upstream path and licence.
