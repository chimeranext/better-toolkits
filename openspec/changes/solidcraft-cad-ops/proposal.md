# Proposal: solidcraft-cad-ops

## Why

The manufacturing-robotics toolkit holds tool-agnostic CAD reference
material. The `modeling-3d` reference skill
(`toolkits/manufacturing-robotics-toolkit/skills/modeling-3d/SKILL.md`
plus `references/modeling-3d/protocol.md`) covers parametric part and
assembly structure in general terms, but gives no command surface an
agent can operate.

SolidCraft (tangency-labs/solidcraft, MIT OR Apache-2.0, branch
`main`) is a parametric 3D CAD application in pure Rust. It runs one
command catalogue from the desktop app, the CLI (`solidcraft-cli`),
JSON command scripts, the Python API and an MCP server
(`solidcraft-cli mcp`). The macro-plan (§2 [CAD], §5 Fase 2A, §12.2)
assigns CAD operation skills to this family in the
manufacturing-robotics toolkit, and cedes
`welding-read-blueprints` to this toolkit from Fase 9 ([DOM] to
[MFG]). No such operation skill exists on `dev` yet.

This change adds four operation skills. Mode: **operate** the
external binary, CLI, scripts or MCP server. This change does not
vendor SolidCraft code or assets.

## What Changes

- Add OpenSpec change `solidcraft-cad-ops` (this folder; proposal,
  design, tasks, delta spec and evidence).
- Add four thin SKILL.md shims (SSS shape) under
  `toolkits/manufacturing-robotics-toolkit/skills/`:
  - `solidcraft-model-parts` — build and check parametric parts.
  - `solidcraft-export-urdf` — export a jointed assembly as URDF
    with per-link meshes, mass and inertia.
  - `cad-draft-workshop-plans` — draft workshop plans (production
    drawings) from a SolidCraft model and export sheets.
  - `welding-read-blueprints` — read welding symbols on blueprints
    (ISO 2553 and AWS A2.4) and cross-check them against model welds.
- Add one substantive protocol per skill under
  `toolkits/manufacturing-robotics-toolkit/references/<skill>/protocol.md`.
  Each protocol states when to use the skill, the real CLI, MCP or
  command ids with the upstream `docs/` path cited, inputs and
  outputs, verification, and honest limits.
- Out of scope (controller integrates): the toolkit `package.json`
  skills catalog, the root `marketplace.json`, and any version bump.

## Capabilities

### New Capabilities

- `solidcraft-cad-ops`: operation skills for the external SolidCraft
  CAD tool — model parts, export URDF, draft workshop plans, and
  read welding blueprints — in the manufacturing-robotics toolkit.

### Modified Capabilities

- None. The existing `modeling-3d`, `cad-cam-handoff`, `dfm` and
  `tolerances-fits` reference skills stay unchanged. The new
  protocols name them as tool-agnostic neighbours, not replacements.

## Impact

- Code and docs: 4 new shim folders, 4 new protocol folders, and this
  OpenSpec change. No existing file is edited by this change.
- Runtime: no new dependency enters the repo. The skills require a
  locally installed `solidcraft-cli` (release package,
  `uvx solidcraft mcp`, `pip install solidcraft`, or a source build:
  `cargo build --locked --release -p solidcraft-cli`). On the
  authoring machine the binary is **not** installed, so the smoke
  run is recorded as pending in the evidence, never as done.
- Licence: SolidCraft is MIT OR Apache-2.0. This change copies no
  upstream code or text beyond short command and parameter
  citations, which the repo licence rule permits with attribution.
  Each protocol cites the upstream path and licence.
