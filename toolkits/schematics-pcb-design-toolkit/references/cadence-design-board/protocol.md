# cadence-design-board — protocol

**Tier: [L2].** Proprietary hosts (Cadence OrCAD Capture CIS and
Allegro PCB Editor) driven through a third-party MCP server over
universal Tcl/DBO (Capture) and SKILL (Allegro) bridges that run
inside the live GUI process. The bridge is not a Cadence
product. In-process only: a live Cadence session on Windows is
required. No headless batch equivalence is claimed.

## When to use

- The deliverable is a Capture design (`.dsn`) or an Allegro
  board (`.brd`), or checks/exports from those tools.
- The user asks to inspect or edit the open Capture schematic
  or Allegro board through an agent.

Do not use for a greenfield board with no Cadence deliverable.
Try [L1] `pcbcraft-design-board` first (sister branch, by slug).
Reference guidance stays in `schematics-pcb-design`.

## Verified surface (fetched 2026-12-15)

- Primary bridge: `boooomkoko/boomflow-cadence-mcp` — MIT, not
  archived, last push 2026-12-13, Go single binary, zero runtime
  dependencies. README mechanism: one tiny universal script in
  each host (`capture_mcp_bridge.tcl` for Capture via Tcl/DBO,
  SPB 16.6–24.1+; `allegro_mcp_bridge.il` for Allegro via
  SKILL), a generic local bridge, structured read-only
  inspection, pre-edit backups, arbitrary Tcl/DBO and SKILL
  execution, verified saves, built-in API guides. Platform:
  Windows with Cadence SPB.
  https://github.com/boooomkoko/boomflow-cadence-mcp
- Alternate bridge: `LTDZ-137666/allegro-mcp` — C++ plugin DLL
  loaded via `axlDllCall` plus SKILL timer bridge, Python
  FastMCP server. Licence reports NOASSERTION and its README
  carries an unresolved tested-version TODO. Flagged: do not
  vendor; use only if the user resolves the licence and version
  questions. Its README correctly states the domain fact this
  protocol relies on: Allegro has no public API; operations go
  through the SKILL interpreter in the running GUI.
- Native surfaces: SKILL/`axl*` plugin API (Allegro) and
  Tcl/DBO (Capture). Vendor site fetch of a guessed Allegro
  product URL returned HTTP 404 on 2026-12-15; no vendor deep
  link is cited in this protocol. Confirm API names in the
  installed SPB version docs at run time.

## Operating boundary

- Live session required. If Capture/Allegro is not running with
  the design open, stop and report.
- Backup before edits. The primary bridge advertises pre-edit
  backups; use them and record the backup path.
- Arbitrary SKILL/Tcl execution is full access to the open
  design. Keep every executed script text in the task evidence.
- Discover the live tool list first. Do not guess SKILL function
  names or signatures; they churn across SPB versions.

## Workflow

1. **Try [L1] first.** No Cadence deliverable:
   `pcbcraft-design-board`.
2. **Check versions.** Record SPB version for both hosts in
   scope. Confirm it sits inside the bridge range (16.6–24.1+
   for Capture per README).
3. **Install bridges in-session.** Load the universal bridge
   script in each host per the bridge README. Connect the MCP
   client. List live tools.
4. **Inspect read-only first.** Query the open design: sheets
   or board, revision-relevant state, units. Compute expected
   results before any mutating call.
5. **Edit in small batches.** One logical change per batch
   (place a part group, move a footprint set, one route
   family). Re-inspect after each batch. On error, fix that
   step; never retry the same script unchanged.
6. **Screenshot-verified milestones.** Because execution is
   in-GUI, corroborate each stage with a viewport screenshot
   plus the read-back query. Script success alone is not proof.
7. **Checks and verified save.** Run the tool's ERC/DRC-class
   checks available in-session. Save through the bridge's
   verified-save path. Reopen or re-query the saved design and
   confirm state. Report: SPB versions, bridge version,
   scripts executed, check results, saved paths.

## GUI fallback ([L3], only after MCP, native CLI, and native API paths are unavailable)

Screenshot-driven Capture/Allegro editing with the same rules:
one change, screenshot, panel read-back, copy-save. Risks:
SKILL command line focus loss, design-intent dialogs, units
ambiguity, no replayable log. State the risks before [L3] work.

## Honest limits

- Smoke status: pending. Cadence SPB and both bridges are
  absent on the authoring machine (checked 2026-12-15). First
  operator run: load bridges, run read-only inspection on a
  sample Capture/Allegro design, make one reversible edit on a
  copy, save verified, record the cycle.
- The primary bridge is young (single-digit stars at fetch
  time) and Windows-bound. Treat tool coverage as per-version
  discovery results, not protocol promises.
- `.brd` is a proprietary binary format. No API path outside
  the live GUI process is claimed.

## References

- Boooomkoko. (2026). *boomflow-cadence-mcp* (MIT).
  https://github.com/boooomkoko/boomflow-cadence-mcp
- LTDZ. (2026). *allegro-mcp* (licence NOASSERTION — flagged).
  https://github.com/LTDZ-137666/allegro-mcp
- Cadence. (2026). *Allegro PCB Editor* (vendor product page;
  confirm current URL on cadence.com at run time).
