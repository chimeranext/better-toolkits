# altium-design-board — protocol

**Tier: [L2].** Proprietary host (Altium Designer) driven through
a third-party MCP server over a DelphiScript bridge running
inside a live Altium session. The bridge is not an Altium
product. A live desktop session is required; no headless
equivalence is claimed.

## When to use

- The deliverable is an Altium project (`.PrjPcb`, `.SchDoc`,
  `.PcbDoc`) or fabrication output from Altium (Gerbers, drill,
  BOM, pick-and-place, STEP).
- The user asks to edit the open Altium design: schematic parts,
  footprints, placement, routing, zones, or design checks.

Do not use for a greenfield board with no Altium deliverable.
Try [L1] `pcbcraft-design-board` first (sister branch, by slug).
Reference-only guidance stays in `schematics-pcb-design`.

## Verified surface (fetched 2026-12-15)

- Primary bridge: `salitronic/eda-agent` — Apache-2.0, not
  archived, last push 2026-12-15. README claims around 650 tools
  on Altium (560+ in the repo description) over a persistent
  DelphiScript bridge: schematic, PCB, library, project
  operations, design review/audits, rendering, auto-placement,
  panelization, and a design-plan executor. The README marks the
  project **experimental** and warns some tools can crash the
  DelphiScript engine. Repeat that warning to the user.
  https://github.com/salitronic/eda-agent
- Alternate bridge: `coffeenmusic/altium-mcp` — MIT, last push
  2026-12-07. MCP server plus Altium API script (Python) for
  query/manipulation of the open project, including symbol and
  footprint creation from datasheets.
- Native API: Altium scripting (DelphiScript/JScript/VBScript
  family) inside the desktop app. Vendor documentation home
  fetched 2026-12-15 with HTTP 200 (altium.com/documentation/).

## Operating boundary

- Backup first. Save a copy of the project before the first
  mutating call. The experimental crash warning is load-bearing.
- Discover the live tool list at session start. Do not guess
  tool names, parameters, or units from this protocol.
- The session shape is live-GUI. If Altium is not running with
  the design open, stop and report. Do not claim a headless run.
- Coordinates and units: confirm the project unit system from
  the live session before placement/routing numbers. Record
  the unit in the report.

## Workflow

1. **Try [L1] first.** No Altium deliverable: `pcbcraft-design-board`.
2. **Start the bridge.** Follow the primary bridge README:
   install/start its DelphiScript bridge in Altium, connect the
   MCP client, list live tools. Record tool count and bridge
   version.
3. **Inspect the open design.** Read project structure, sheets,
   board presence, stackup, and rules. Record the state before
   any edit.
4. **Schematic stage.** Place/connect parts, assign footprints,
   run ERC. Fix every ERC error before board sync. Read back
   net/parameter state after the stage.
5. **Board stage.** Sync schematic to board (review the change
   list before any ECO apply), place components, draw outline,
   route copper, pour zones. One logical stage per batch;
   re-inspect after each stage.
6. **Checks.** Run ERC and DRC. Zero blocking findings required
   before export. A check that could not run is a failed gate,
   not a pass.
7. **Export and verify files.** Generate the agreed outputs
   (Gerbers, drill, BOM, pick-and-place, STEP). Confirm each
   file exists, is non-empty, and matches the checked design
   revision. Save the project. Report tool counts, ERC/DRC
   results, unit system, and output paths.

## GUI fallback ([L3], only after MCP, native CLI, and native API paths are unavailable)

Screenshot-driven editing in a live session: screenshot, one
change, screenshot, read back in panels, save a copy. Risks:
modal dialogs, ECO preview confusion, selection ambiguity at
high zoom-out, no replayable command log. State the risks
before [L3] work. DRC/ERC must still close before export.

## Honest limits

- Smoke status: pending. Altium Designer and both bridges are
  absent on the authoring machine (checked 2026-12-15). First
  operator run: start bridge, run read-only inspection queries
  on a sample project, make one reversible schematic edit on a
  copy, run ERC, record the cycle.
- Experimental maturity is upstream-declared. Tool behaviour
  can crash the host; backups are part of the protocol, not
  advice.
- Fabrication readiness is not established by DRC alone.
  Export-file verification in step 7 is mandatory.

## References

- Salitronic. (2026). *eda-agent — MCP server for Altium
  Designer* (Apache-2.0, experimental).
  https://github.com/salitronic/eda-agent
- Coffeenmusic. (2026). *altium-mcp* (MIT).
  https://github.com/coffeenmusic/altium-mcp
- Altium. (2026). *Altium Designer documentation*.
  https://www.altium.com/documentation/
