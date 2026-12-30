# Proposal

Change ID: pcbcraft-eda-ops

## Why

The existing `schematics-pcb-design` skill gives reference-only KiCad
guidance. It does not operate an EDA tool. The macro-plan assigns the
[PCB] EDA operation to a new pair of tool-operation skills in the same
toolkit: `pcbcraft-design-board` for schematic, layout and checks, and
`pcbcraft-export-manufacturing` for fabrication and assembly outputs
(macro-plan §2 [PCB], §5 Fase 2C, §12.2 Tangency Labs navigation).

Upstream PCBCraft (`tangency-labs/pcbcraft`, MIT OR Apache-2.0) ships a
CLI and MCP server (`pcbcraft-cli mcp`) with a shared command path for
the desktop editor, a live MCP connection, and headless sessions. That
surface supports the full flow from schematic parts to a checked board
and exported fabrication files. This change turns that documented
surface into two repo skills. Each skill carries a thin SSS shim and a
protocol that cites upstream documentation by path.

The `pcbcraft-gpl` line (GPL-3.0) stays excluded. This change reads no
GPL-line repository, vendors no PCBCraft or KiCad code, and operates
only the MIT/Apache line as an external binary (macro-plan §6.4).

## What Changes

- New skill `pcbcraft-design-board` in
  `toolkits/schematics-pcb-design-toolkit/`:
  - Thin shim at `skills/pcbcraft-design-board/SKILL.md` (SSS shape).
  - Protocol at `references/pcbcraft-design-board/protocol.md` covering
    board setup, footprint assignment, reviewed schematic-to-board
    sync, placement, routing, ERC/DRC, KiCad import, and the live
    versus headless MCP session choice.
- New skill `pcbcraft-export-manufacturing` in the same toolkit:
  - Thin shim at `skills/pcbcraft-export-manufacturing/SKILL.md`.
  - Protocol at `references/pcbcraft-export-manufacturing/protocol.md`
    covering preconditions, Gerber and drill fabrication output, the
    IPC-D-356A test netlist, BOM and placement files, assembly
    variants and profiles, the assembly drawing, and connectivity
    verification of the exported file set.
- Both protocols state the runtime discovery discipline of the upstream
  command API (`list_commands`, `describe_commands`, version pin,
  `expected_revision`, error codes) instead of freezing a copy of the
  upstream catalog.
- Both protocols declare the local binary smoke test as pending. The
  `pcbcraft-cli` binary was absent on the authoring machine at writing
  time (verified 2026-12-15), so no protocol step claims a local run.

Catalog registration stays with the controller integration step. This
change does not edit `toolkits/schematics-pcb-design-toolkit/package.json`,
any `plugin.json`, or the root `marketplace.json`. The two new skill
folders therefore report as catalog drift in
`.github/scripts/check-skills-catalog.py` until the controller lists
the names and applies the version bumps that the pre-push gate and
`AGENTS.md` require.

## Capabilities

### New Capabilities
- `pcbcraft-eda-ops`: Operate PCBCraft (MIT/Apache line only) as an
  external EDA tool through `pcbcraft-cli mcp` for board design and
  manufacturing export, inside `schematics-pcb-design-toolkit`.

### Modified Capabilities
- None. The reference-only `schematics-pcb-design` skill keeps its role
  and its files stay unchanged.

## Impact

- New folders under `toolkits/schematics-pcb-design-toolkit/skills/`
  and `toolkits/schematics-pcb-design-toolkit/references/` plus this
  OpenSpec change folder.
- Runtime: no new repo dependency. Use requires a separately installed
  or built `pcbcraft-cli` binary (upstream release download or
  `cargo build --locked -p pcbcraft-cli`). No binary runs during the
  authoring of this change.
- Controller follow-up: list `pcbcraft-design-board` and
  `pcbcraft-export-manufacturing` in the toolkit `package.json` skills
  catalog, bump versions per `AGENTS.md`, then the catalog and SSS
  gates pass on the integrated tree.

## Non-goals

- Any use of the `pcbcraft-gpl` line: no fetch, no vendor, no adapted
  code or text (GPL-3.0, macro-plan §6.4).
- Vendoring PCBCraft or KiCad code, symbols, or footprints into this
  repo. The skills operate the external tool and cite its docs.
- Catalog, marketplace, or version-bump edits. The controller owns
  that integration step.
- A claim of manufacturing readiness. Upstream states that its current
  checks and exporters do not establish manufacturing readiness.
- Autorouting. Upstream offers route planning and a Specctra DSN
  export for external autorouters. This change documents planning and
  manual or agent-placed routing only.

## Success criteria

- Both protocol files exist and cite upstream paths for each topic:
  schematic-to-board sync, footprint assignment, routing and DRC,
  Gerber/BOM/assembly outputs, KiCad import, and live versus headless
  MCP.
- Both shims pass the SSS gate shape in
  `.github/scripts/check-sss-shims.py` with no new violation.
- The catalog gate reports drift limited to the two new skill names,
  pending controller integration. No other drift appears.
- Every commit message passes
  `shared/references/asd-ste100/scripts/prose_gate.py commit-msg`.
- The evidence file at `evidence/evidence-pcbcraft-eda.md` records
  files, commands with results, the pending smoke test, and open
  uncertainties.
