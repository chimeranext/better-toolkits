# pcbcraft-design-board — protocol

## Purpose

Operate PCBCraft as an external EDA tool through MCP to design a board:
place schematic parts, assign footprints, sync the schematic onto the
board through a reviewed update, place and route copper, and pass ERC
and DRC. Fabrication and assembly export live in the companion skill
`pcbcraft-export-manufacturing`. Reference-only KiCad guidance stays in
`schematics-pcb-design`.

## Upstream grounding

This protocol follows upstream documentation in `tangency-labs/pcbcraft`
(branch `main`, fetched 2026-12-15 through raw GitHub URLs under
`https://raw.githubusercontent.com/tangency-labs/pcbcraft/main/`):

- `README.md` — Download, What you can do today, Not there yet, AI assistants and MCP
- `docs/mcp.md` — live MCP, headless MCP, discovery guidance
- `docs/automation/command-api.md` — catalog, version pin, error codes
- `docs/automation/board-commands.md` — board creation, rules, footprint moves, route planning pointers
- `docs/automation/part-commands.md` — part placement, fields, footprint assignment through `part.set_fields`
- `docs/automation/headless-mcp.md` — headless sessions, checks, routing commands, save rules
- `docs/automation/ui-automation.md` — live-only `ui.*` input and screenshots
- `docs/pcb-layout-workflow.md` — setup, Update PCB, outline, routing, checks, export steps
- `docs/pcb/single-board-update.md` — preview, apply, cancel, and baseline adoption
- `docs/pcb/route-planning.md` — `pcb.plan_route`, shove modes, differential pairs
- `docs/schematic/kicad-import.md` — KiCad import routes and exactness refusals
- `docs/capabilities/projects.md` — project storage and KiCad 6–10 interchange
- `docs/book/SUMMARY.md` and `docs/book/introduction.md` — user-guide flow index

Upstream moves. Runtime discovery wins over this text when the two
disagree.

## Operating boundary

- Operate only the `tangency-labs/pcbcraft` MIT OR Apache-2.0 line
  through the external `pcbcraft-cli mcp` binary. Release downloads
  bundle `pcbcraft-cli`. A source build uses Rust 1.95 or later and
  `cargo build --locked -p pcbcraft -p pcbcraft-cli` (upstream
  `README.md`).
- Never use, fetch, vendor, or adapt the `pcbcraft-gpl` GPL-3.0 line.
  The macro-plan excludes that line for this BSL-1.1 monorepo.
- Vendor no PCBCraft or KiCad code into this repo. This skill holds
  operating instructions and citations only.
- Never claim a command ran until the binary answered in the current
  session. A missing binary means stop and report the missing
  prerequisite.

## Session choice: live versus headless

Pick the session shape before the first command. The shapes expose
different command sets.

| Shape | How to start | Revision and undo | Reach |
|---|---|---|---|
| Live desktop | Open the project in the desktop editor, then enable the local connection at Help → Connect AI assistants → Enable local connection and copy the client configuration. Scripted launch: `pcbcraft --live-mcp-connection-file <file> <project>` plus `pcbcraft-cli mcp --connection-file <file>` in a separate process. | Shares the editor session, its undo history, and its approval prompts with the human operator. | All live catalog commands, including window commands and `ui.*` automation. Headless-only commands stay absent. |
| Headless | `pcbcraft-cli mcp --project <path-to-folder-or-.pc>` | Own counter. Not saved with the project. Never compare revisions across sessions. | Project commands plus `file.save`, `file.save_as`, and `file.compare_board`. Window, view, and `ui.*` commands return `needs_live_editor`. |
| Headless read-only | `pcbcraft-cli mcp --read-only --project <path>` | Own counter. The host fixes the scope at startup. No request widens it. | Queries, checks, and data exports only. Edits, undo, save, and save-as return `out_of_scope`. |

Live-session constraints from `docs/mcp.md`:

- Pass `--wait 630` when you start the bridge yourself. Background jobs
  such as `pcb.check_design` can run for minutes. A shorter wait ends
  in `no_reply` while the job may still apply its result. Inspect the
  project before you retry any edit after a lost reply.
- Ordinary live requests must fit a 64 KiB first frame. Split large
  work into smaller requests. Large Board Setup Preview and Apply
  requests use a larger transfer in updated builds. Pass
  `inspect: false` for those calls and inspect separately.
- Replies stop at a 16 MiB live limit. A move or report that would
  pass the limit returns `cap_exceeded` before any edit lands. Retry
  with `inspect: false` or move the work to a headless session.
- Dialogs and running file operations hold the editor. A refused
  command reports `unavailable` with `details.blocker` and, for
  dialogs, `details.dialog`. Dismiss through the named `ui.*` target
  or stop a stalled import with `file.abandon`, then retry.

Headless constraints from `docs/automation/headless-mcp.md`:

- A session started without `--project` has no saved location.
  `file.save` then returns `unavailable`. Use `file.save_as` with an
  absolute path and format `folder` or `archive` for a new location.
- `file.save` writes only an editable session project. It fails with
  `unavailable` when the files changed on disk since open or since the
  last save. Keep your edits with `file.save_as` in that case.
- Read-only sessions pour a missing zone fill in memory for checks and
  fabrication export. They never write project files.
- `--read-only` cannot combine with `--connect`. It grants no access
  to a live editor window.

Use live when a human must watch the canvas, approve edits, or drive
controls that only the editor exposes. Use headless for scripted,
repeatable, or batch work. Use read-only headless for review,
verification, and export checks against a saved project.

## Command discipline

1. Discover before you call. Run `list_commands` with
   `detail: false` for the compact ranked catalog. Fetch full schemas
   with `describe_commands` in batches of about 8–10 commands (64 per
   call at most) or `describe_command` for one command. Search folded
   namespaces with a `filter` value such as `"pcb."`. Never guess
   parameter names from memory.
2. Read the API state from the discovery reply. The reply carries
   `command_api_version`, `catalog_revision`, and `capabilities`. The
   upstream docs report version 3 at fetch time. Treat the live value
   as truth. Pass a held `catalog_revision` as `if_none_match` to skip
   an unchanged catalog. Pin `version` on `execute` when a script must
   reproduce one contract. A `version_mismatch` reply means refresh
   discovery, adapt the call, and retry. The command does not run
   under a wrong pin.
3. Inspect, then edit against the inspected revision. Send
   `expected_revision` on every edit. A `stale_revision` reply carries
   `current_revision` in `details`. Re-inspect and re-plan. Never
   retry the stale request unchanged.
4. Bound reply size. Send `inspect: false` on ordinary edits. Query
   and export commands keep their own result data under
   `inspect: false`.
5. Branch on error `code`, never on message wording. Stable codes
   include `unknown_command`, `invalid_params`, `unavailable`,
   `stale_revision`, `not_found`, `cap_exceeded`, `needs_live_editor`,
   `denied`, `cancelled`, `busy`, `no_reply`, `connection_failed`,
   `invalid_request`, `version_mismatch`, and `out_of_scope`. Treat an
   unknown code like `unavailable`. After `no_reply` or
   `connection_failed` on an edit, inspect project state first. The
   edit may have landed.
6. Keep coordinates in integer nanometres. Every length, width, and
   position field in the catalog uses nanometre integers.

The MCP server instructions and the built-in Assistant point agents to
the resource `pcbcraft://guides/schematic-to-pcb`, a short guide from
placed parts to a checked board (`docs/mcp.md`). Read that guide at the
start of a new design.

## Workflow

### 1. Open or start the project

- Headless: start with `--project` on a saved folder or `.pc` archive,
  or run `project.new` in an empty session.
- Live: open the project in the editor and connect the client.
- Read the project with `inspect_project`. Record the revision, the
  sheets, and whether a board exists. For one board area or one sheet,
  prefer the bounded reads `pcb.inspect_region` and
  `schematic.inspect_sheet` over a full inspection.

### 2. Place and wire schematic parts

- Search libraries first with `library.search`. Place parts with
  `schematic.place_part` (full native dependency set, optional `unit`
  or `units` for multi-unit parts) or `schematic.place_symbol` for a
  loose symbol.
- Join terminals with `schematic.connect_pins` for a direct join or
  `schematic.route_wire` for a routed wire that avoids symbol bodies
  and other nets. Both accept a `dry_run` preview in the routed case.
- Name nets with labels and power symbols. Run `schematic.run_erc`,
  then read `schematic.erc_report`. Status moves from `not_run` to
  `current` on a run, and back to `stale` after any edit. Current
  rules cover no-connect intent, buses, and hierarchy pairing. Use
  `schematic.check_no_connects` and `schematic.check_overlaps` for the
  focused reports.
- Correct a wrong package choice at the part level with
  `part.set_fields` (one revision-checked undo step for many rows,
  `dry_run` supported) and read rows back with `part.inspect_fields`.

### 3. Create the board and set its rules

- `pcb.create_board` adds the first board. Without `setup`, the reply
  carries a `next` pointer to `pcb.initialize_board_setup`. Call it
  next with an even `copper_layers` count from 2 through 64 and the
  current `expected_revision`. A board created with `setup` already
  holds its layers.
- Save board defaults with `pcb.set_rules` (complete `rules` object,
  or `rules: null` for built-in defaults). Request overrides in later
  checks and routing can tighten authored limits. They cannot weaken
  authored minimums or maximums and never persist a change.
- Author an immutable assembly output profile here only when the
  export step needs it. The export protocol owns that topic.

### 4. Assign footprints before sync

- Assign a package to every board-eligible part before the reviewed
  update. The assignment names `library`, `definition`,
  `definition_revision`, a terminal-to-pad `mapping`, and optional
  `unconnected_pads`. Set it through the part fields path in
  `part.set_fields` or through the Update PCB dialog action
  **Assign footprint to `<reference>`**.
- `part.inspect_fields` reports the current assignment per component,
  or null when no package exists. A missing package blocks the update
  with a named error per part.
- Changing the package of an already placed part stages desired intent
  only. Placed geometry changes at the reviewed update in step 5, not
  at assignment time.

### 5. Sync schematic to board with a reviewed update

1. Run `pcb.preview_update` with `board` and `expected_revision`. The
   preview freezes the authored input and returns a `plan_token`, the
   complete component and connectivity changes, and blockers. It
   changes no project data, revision, or undo history. `can_apply` is
   true only when the blocker list is empty.
2. Resolve every blocker. Typical blockers: a missing footprint
   assignment, an unmappable terminal-to-pad map, or a pad override
   that a newer footprint revision cannot carry forward.
3. Apply with `pcb.apply_update` and the same `board`,
   `expected_revision`, and `plan_token`. Apply publishes the physical
   candidate and its accepted baseline in one undo step. Unchanged
   footprint identities, positions, rotations, setup, and board
   graphics survive. Added parts stay unplaced with accepted
   assignments.
4. Cancel with `pcb.cancel_update` (token only) when the review stops.
   A new preview replaces the cached one. Authored edits, undo, redo,
   and project switches invalidate the token. Tokens never persist in
   saved files and never replay in another session.
5. Place accepted parts onto the board with
   `pcb.place_assigned_footprints` (explicit `components` in placement
   order, `board`, `x_nm`, `y_nm`, optional quarter-turn `rotation`,
   `expected_revision`) or resume placement from the reopened Update
   PCB dialog. The dialog lives at Capture → PCB → Update PCB and at
   Layout → Board → Update PCB. Live MCP opens the same dialog with
   `app.update_pcb`.
6. Boards with placed footprints but no accepted baseline need one
   `pcb.initialize_update_baseline` adoption first. Adoption records
   the current package choices and connectivity as the accepted
   predecessor. It cannot reconstruct an earlier accepted state.

Preview and Apply also define what later exports trust. The accepted
board netlist (`pcb.export_netlist`, basis `accepted`) reflects the
last applied update, not unapplied schematic edits.

### 6. Place parts and draw the outline

- Move parts with `pcb.set_footprint_transform` (center, whole-degree
  rotation, optional `side` front or back), `pcb.place_near_pad`
  (next to a chosen anchor pad of another footprint), `pcb.align_footprints`,
  `pcb.swap_footprints`, or `pcb.arrange_on_circle`. All carry the ends
  of tracks that sit on moved pads and report `dragged_tracks` plus
  `courtyard_overlaps` warnings. `dry_run: true` plans the same move
  without an edit for the transform family.
- Refuse any move that joins two nets. The error `details` name both
  nets and locate the touching copper. Fix placement or routing and
  retry from a fresh inspection.
- Draw Board Outline graphics with `pcb.add_drawing` and
  `pcb.set_drawing` on the Board Outline layer: ordered `points`,
  `closed` flag, 2–256 vertices, at least three when closed. World
  coordinates grow downward on screen. Fabrication output flips Y (see
  the export protocol).

### 7. Route copper and pour zones

1. Plan first with `pcb.plan_route`: `from` and `to` pad or copper
   addresses, one copper `layer`, optional `width_nm`, `posture`
   (`diagonal` or `orthogonal`), and `mode` (`highlight`, `shove`, or
   `shove_vias`). A `reached` outcome returns points plus any
   `replacements` and `via_moves` that shove modes propose. Blocked
   and incomplete outcomes return a blocker and the last legal point.
2. Commit a reached plan with `pcb.add_tracks`: `board`, copper
   `layer`, 2–256 ordered `points`, `width_nm` between 10,000 and
   10,000,000, `expected_revision`, plus the plan `replacements` and
   `via_moves` with the captured revision when the plan carries them.
   Layer changes inside a route travel as `layer_changes` entries
   `{at, layer}` and place a through via at that vertex. One route is
   one undo step. The reply returns `track_ids` and `via_ids`.
3. Place standalone vias with `pcb.add_via` or rows and rings with
   `pcb.add_via_array` (2 to 16,384 vias, linear `step` or circle
   `radius_nm`).
4. Define zones with `pcb.add_zone` (exactly one of `layer` or
   `layers` under command API version 3), adjust with `pcb.set_zone`,
   remove with `pcb.delete_zones`. Zone commands edit outlines only.
   Fill with `pcb.refill_zones`, clear with `pcb.unfill_zones`, and
   measure current fill with `pcb.inspect_zone_fill`.
5. Routing refuses a new short in the copper it touches. Routing
   does not check clearance. Clearance is a DRC topic in step 8.

### 8. Run ERC and DRC, then hand off

- Schematic side: `schematic.run_erc` plus `schematic.erc_report`.
  Re-run after edits, because the cached report goes stale on the
  first change.
- Board side: `pcb.check_design` with `board` and an optional page
  `limit` (1–1000, default 1000). Findings carry `kind`, `message`,
  an `at` point, and `items`. Kinds include `short`, `clearance`,
  `track_width`, `via_diameter`, `via_drill`, `annular_ring`,
  `unconnected`, `no_outline`, `ambiguous_outline`, `outside_board`,
  `edge_clearance`, `courtyard_overlap`, `zone_fabrication`, and
  conditional drill-spacing, silkscreen, mask-sliver, and
  parallel-run kinds when board rules enable them. Page with the
  opaque `after` cursor or with `offset` up to 9000. Every page of one
  finding set shares a `fingerprint`. Pass the first page fingerprint
  on later pages. A `stale: true` reply after a refill means start
  again from page one.
- An `unconnected_unavailable` finding means the check could not read
  accepted connectivity, for example on a board that lacks an accepted
  baseline. Run the reviewed sync in step 5 and check again. Treat the
  finding as a failed gate, not as a pass.
- Optional review: `pcb.route_quality_report` flags detours, loops,
  acute corners, dangling ends, and layer-hop via pairs that DRC does
  not cover.
- Hand off to `pcbcraft-export-manufacturing` only when the current
  design check shows no blocking findings under the board rules.
  Upstream warns that current checks and exporters do not establish
  manufacturing readiness. Export adds file-level verification on top
  of DRC. It never replaces DRC.

## KiCad import

Upstream supports KiCad 6–10 interchange (upstream `README.md` and
`docs/capabilities/projects.md`). Pick the route by session shape.

| Route | Entry point | Input | Effect |
|---|---|---|---|
| CLI and desktop project import | `pcbcraft-cli import-kicad SOURCE DESTINATION`, or File → Import in the desktop editor, or live `file.import_kicad` with absolute `path` and optional absolute `board` | `.kicad_pro`, root `.kicad_sch` with child sheets, or standalone `.kicad_pcb`. Optional `--board` pairs a matching board. Destination ends in `.pc` for an archive, else a new folder. | Writes a new native project and prints the conversion report. The destination must be fresh. Existing destinations never change. |
| Headless schematic import | `project.import_kicad_schematic` with `text` and optional `name` | One self-contained `.kicad_sch`, UTF-8, at most 8 MiB. | Replaces the session project in one undo step and returns a report of left-out items. Refused in read-only sessions. |

Exactness rule: import succeeds exactly or refuses with named reasons.
Anything that would change a connection, copper, or fabrication output
blocks the whole import. Appearance the native model cannot hold is
left out and listed in the report. Limits from
`docs/schematic/kicad-import.md`: 8 MiB schematic text, 64 sheet
occurrences, 32 MiB board source. Referenced files stay inside the
root schematic directory tree.

Operator checklist:

1. Confirm the destination path does not exist.
2. Run the import. Keep the report. Fix every named blocker in KiCad
   and re-run. Never edit the imported project to silence a refusal.
3. Expect no footprint assignment from import alone. The KiCad
   Footprint field imports as a `KiCad footprint` field. Assign real
   packages in step 4 and adopt a baseline in step 5 before routing or
   export.
4. Run ERC and a first `pcb.check_design` on the imported board. Read
   the conversion report items before any export claim.
5. Live imports run as background jobs. Track `file.operation.id` in
   the reply against `inspect_editor` `file.last` values. Stop a
   stalled load with `file.abandon`. Close a finished report with
   `file.close_import_report` or its dismiss target.

## Limits and uncertainties

- Upstream marks PCBCraft as early development. The README lists full
  ERC and DRC coverage and advanced routing as remaining work.
- The command catalog changes between builds. Discovery at session
  start is the only reliable contract.
- Check and export behavior varies by session scope. Read-only
  sessions pour zone fill in memory. Editable sessions refuse export
  on a pending, unfilled, or failed fill until you refill.
- Smoke status: pending. This protocol is grounded in upstream
  documentation fetched 2026-12-15. No local `pcbcraft-cli` run backs
  these steps yet. The first operator run SHALL start read-only
  (`list_commands`, `inspect_project` on the bundled dual-LED or
  sensor-node example) and record results in the change evidence
  before any workflow step is called verified.

## References

- Tangency Labs. (2026). *PCBCraft* [Computer software]. MIT OR
  Apache-2.0. https://github.com/tangency-labs/pcbcraft — start at
  `README.md`, then `docs/mcp.md` and `docs/automation/command-api.md`.
- Macro-plan (local planning document, sections 2, 5 Fase 2C, 6.4, and
  12.2): places this skill in `schematics-pcb-design-toolkit` and
  excludes the `pcbcraft-gpl` line.
