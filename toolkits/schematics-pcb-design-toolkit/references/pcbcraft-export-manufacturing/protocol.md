# pcbcraft-export-manufacturing — protocol

## Purpose

Turn a DRC-checked PCBCraft board into fabrication and assembly
outputs, then verify the exported files themselves: Gerber fabrication
layers, Excellon drills, an optional IPC-D-356A bare-board test
netlist, BOM and placement files, and an assembly drawing PDF. Board
design, sync, routing, and checks live in the companion skill
`pcbcraft-design-board`. Reference-only KiCad output guidance stays in
`schematics-pcb-design`.

## Upstream grounding

This protocol follows upstream documentation in `tangency-labs/pcbcraft`
(branch `main`, fetched 2026-12-15 through raw GitHub URLs under
`https://raw.githubusercontent.com/tangency-labs/pcbcraft/main/`):

- `README.md` — Outputs row in What you can do today, and Not there yet limits
- `docs/capabilities/manufacturing.md` — available fabrication, BOM, variant, and profile surface, plus remaining scope
- `docs/manufacturing/fabrication-mcp.md` — `pcb.export_fabrication`, package review, connectivity check
- `docs/manufacturing/bom-and-placement.md` — BOM table, file formats, assembly ZIP, variants, profiles, MCP table
- `docs/manufacturing/assembly-drawings.md` — `pcb.export_assembly_drawing` pages and refusals
- `docs/manufacturing/fabrication-profile-check.md` — `pcb.check_capability` limits and results
- `docs/manufacturing/test-netlist.md` — IPC-D-356A file rules (linked from fabrication-mcp)
- `docs/manufacturing/drill-files.md` — Excellon drill file rules (linked from fabrication output docs)
- `docs/automation/board-commands.md` — placement origin, assembly profiles, `pcb.check_assembly`
- `docs/pcb/via-protection.md` — via protection values and the `-Via-Protection.csv` schedule
- `docs/pcb-layout-workflow.md` — Export and review fabrication files section

Upstream moves. Runtime discovery wins over this text when the two
disagree.

## Operating boundary

- Operate only the `tangency-labs/pcbcraft` MIT OR Apache-2.0 line
  through the external `pcbcraft-cli mcp` binary. Release downloads
  bundle `pcbcraft-cli`. A source build uses Rust 1.95 or later and
  `cargo build --locked -p pcbcraft-cli` (upstream `README.md`).
- Never use, fetch, vendor, or adapt the `pcbcraft-gpl` GPL-3.0 line.
- Vendor no PCBCraft or KiCad code into this repo.
- Never claim an export ran until the tool returned file contents in
  the current session. Never report fabrication readiness from export
  success alone. Upstream states that its current checks and
  exporters do not establish manufacturing readiness.

## Session choice (condensed)

The full session table lives in the `pcbcraft-design-board` protocol.
The export-relevant differences:

| Shape | Export behavior |
|---|---|
| Live desktop | Output Setup generates the same packages as MCP. The Manufacturing workspace reviews a saved ZIP with manifest verification, layer toggles, and drill counts. `app.open_fabrication_package` opens a ZIP path in a pane. |
| Headless editable | Export and check commands return file names and text contents in the reply. The caller writes files and builds any ZIP. `execute` on `pcb.export_fabrication` returns no ZIP. |
| Headless read-only | Exports, BOM reads, and connectivity checks run. A missing zone fill pours in memory for checks and fabrication export. An unfilled-after-`pcb.unfill_zones` or failed fill refuses export until an editable session refills. |

## Preconditions gate

Stop at the first failed item. Route design faults back to
`pcbcraft-design-board`. Do not export around a failed gate.

1. **Board setup and outline.** The board holds a setup, a resolvable
   placement origin, and at least one closed Board Outline loop.
   `pcb.export_fabrication` refuses export without all three. Open
   outline paths never count as the board edge.
2. **Placement origin.** Read `placement_origin` from board inspection
   and set it deliberately with `pcb.set_placement_origin`:
   `{"kind":"board_zero"}`, `{"kind":"outline_lower_left"}`, or
   `{"kind":"point","x_nm":...,"y_nm":...}`. Fabrication output writes
   X right and Y up from the origin. Board coordinates grow downward,
   so a board_zero origin on a positive-Y drawing yields negative Y in
   the files. `outline_lower_left` gives nonnegative coordinates from
   the outline corner. A per-run `origin` in the export configuration
   overrides the saved origin for that run only.
3. **Accepted baseline is current.** The reviewed schematic-to-board
   update (`pcb.preview_update`, then `pcb.apply_update` in the design
   skill) holds no pending removals and no pending package or pad-map
   changes. Assembly export refuses while any remain and names the
   references. The IPC-D-356A test netlist option refuses while board
   and schematic differ.
4. **Current design check.** Run `pcb.check_design` for the current
   revision and record the report `fingerprint`. Fix or explicitly
   accept every finding by kind before export. A check report from an
   earlier revision proves nothing about the exported files.
5. **Zone fill state.** Copper zone output comes from the current
   fill. In an editable session, run `pcb.refill_zones` first. Export
   refuses while the fill is pending, cleared, or failed. Read-only
   sessions pour a missing fill in memory. They refuse after an
   explicit unfill or a failed fill, with the failure reason.
6. **Fabricator fit (when a fabricator is chosen).** Build a
   fabrication profile from the fabricator page for that service.
   PCBCraft ships no fabricator values. Record the source page and
   date in profile provenance. Run `pcb.check_capability` with the
   complete `profile` document and optional `board`. Read results per
   limit: `passed`, `failed` with a count, `incomplete` with a reason,
   or `not_checked`. A null overall `passed` means an incomplete
   limit, not a pass. The check never reads or changes board rules.

## Fabrication package

Generate with `pcb.export_fabrication`. Pass either a saved recipe
UUID as `recipe` or an inline `configuration`. Never pass both. When
you pass `configuration`, its board address must match the addressed
board.

Default output set (no configuration):

- Gerber X2 copper layer per copper layer, plus mask, paste, and
  silkscreen for both sides, plus the outline layer.
- One plated Excellon drill file. A separate non-plated drill file
  appears when the board holds placed circular non-plated holes.
  Straight slots route as linear moves in drill output.
- A `-Via-Protection.csv` schedule when any via states a protection
  value and drill files are in the set. Mask files open a protected
  via face only where its protection leaves the face uncovered.

Inline `configuration` mirrors an Output Setup recipe: filename stem,
Gerber layer UUIDs, drill inclusion, and `units: "mm"`. Omit
`assembly_profile` for bare-board fabrication. Unknown or unsupported
layer IDs refuse the export. Selecting Board Outline requires a
closed loop. Selecting copper uses the current zone fill per gate 5.

Optional additions on the same configuration:

- `assembly_layers: true` adds one Gerber X3 component layer per side
  with populated placements, named `<stem>-Assembly_Top.gbr` and
  `<stem>-Assembly_Bottom.gbr`. The layers share the bare-board
  coordinate identity (`.SameCoordinates`). Do-not-populate parts stay
  out. A side without such parts gets no file. The whole package
  refuses when a populated placed part lacks a footprint definition,
  when two placements share a reference, or when the package fails
  read-back through the Manufacturing reader.
- `test_netlist: true` adds `<stem>-Netlist.d356`, an IPC-D-356A
  bare-board test netlist with one record per pad, via, and unplated
  hole. The option is additive and refuses while board and schematic
  differ.

Saved `recipe` runs add `fabrication.run` provenance: captured project,
creation time, and DRC freshness (`clean`, `failed`, or `stale`).
Recipe Gerber output carries creation date and project UUID headers.

Reply contents. Write every returned file before you report success:

- `fabrication.files` — `{name, contents}` text records. The command
  writes no files and builds no ZIP.
- `fabrication.origin` — anchor, source, resolved point, and
  `axes: "x_right_y_up"`.
- `fabrication.manifest` — generator version plus ordered member
  records `{name, size_bytes, sha256}` over uncompressed UTF-8 bytes.
  For a recipe run, the manifest matches the ZIP `manifest.json` for
  the same capture.
- `fabrication.drill_chart` — one row per drill tool in declaration
  order: `plating`, tool number, `diameter_nm`, written `size_mm`, and
  hole `count`. Rows derive from the same holes as the drill files.
- `fabrication.outline` — closed contours, bounds, and overall width
  and height in the output frame, when the outline file is in the set.

Desktop path: Manufacture → Fabrication → Output Setup selects layers,
drills, name, and origin, saves board recipes, and generates the ZIP.
Review the saved ZIP in the Manufacturing workspace. Read the
preflight findings and drill tool counts there before handoff.

Known fabrication limits (upstream `README.md` and
`docs/capabilities/manufacturing.md`): the Outline Gerber carries the
board outline only, with no slot contours. The manifest identifies
member bytes. It carries no board revision. Third-party archive
formats and release comparison stay out of scope.

## Verify the exported files

Generation success proves file creation. It proves nothing about
copper connectivity in the artwork. Always run the file-level check.

`pcb.check_fabrication_connectivity` compares a package against the
board accepted netlist. Pass exactly one input form:

- `files`: the `{name, contents}` list from `pcb.export_fabrication`
  (at most 79 members). The command packs a fresh manifest.
- `package`: a ZIP as base64, at most 8 MiB decoded. The ZIP manifest
  must match every member. A changed file needs a new manifest, so
  prefer the `files` form after any edit.

The reply `connectivity` object carries:

- `verdict`: `match`, `mismatch`, or `incomplete`.
- `opens`: expected nets whose pads lie on separate copper pieces,
  with pad fragments per piece.
- `shorts`: copper pieces that hold pads of more than one expected net.
- `missing_pads`: expected pads with no plotted copper left in the
  profile.
- `incomplete`: reasons with `kind` values `unreadable_package`,
  `missing_file`, `out_of_sync`, or `unsupported_geometry`.
- `checked`: expected net and pad counts, copper layers read, and
  hole counts.

Rules:

- `match` is the only handoff verdict. Fix every open, short, and
  missing pad in the design, re-export, and recheck.
- `incomplete` stops the handoff. Restore the missing evidence or
  resolve the out-of-sync state first. Never report incomplete as a
  pass.
- Electrical contact comes from package geometry. Gerber X2 pad
  attributes identify pads. They never prove contact.
- The package holds no source board revision. The reply `revision`
  belongs to your session, not to the files. An older package compares
  against current accepted nets and reports its differences as opens,
  shorts, or missing pads.
- Every plated hole counts as a through hole in this check. Blind,
  buried, and back-drilled structures stay unmodeled. A pad with
  copper only on inner layers carries no X2 pad attribute and reports
  as missing.

## BOM and placement files

Build tables from the schematic. No board is required for BOM reads.
A placed board is required for the assembly ZIP.

| Command | Result | Board needed |
|---|---|---|
| `project.bom` | Table as `columns` plus `rows` of cell text. Optional `grouped` and `variant`. Read-only. | No |
| `project.export_bom` | One file record `{name, encoding, contents}`. Required `format`: `csv`, `tsv`, `xlsx`, or `html`. The caller writes the file. | No |
| `project.check_bom` | Problems of Base or one variant: `findings` with rule, severity, message, references, and components, plus counts and an `unknown` count for parts whose footprints need comparison. | No |
| `project.compare_bom` | Change list against Base, another variant (`before_variant`), or saved BOM text (`before_bom`, at most 8 MiB). Kinds: `added`, `removed`, `changed`, `quantity`, `designators`, `renumbered`. | No |
| `pcb.export_assembly` | `assembly.files`, `assembly.origin`, `assembly.manifest`. Read-only. | Yes |

File membership rules from `docs/manufacturing/bom-and-placement.md`:

| Part state | Per-part BOM | Grouped BOM | Placement |
|---|---|---|---|
| Do not populate | Listed with `DNP` set | Left out | Left out |
| Exclude from BOM | Left out | Left out | Listed |
| Exclude from position files | Listed | Listed | Left out |
| Exclude from board | Left out | Left out | Left out |

Per-part columns start with Reference, Value, Footprint, Manufacturer,
and MPN. Ranked alternate parts add three columns per rank after MPN.
Placement rows carry Reference, Value, Footprint, X (mm), Y (mm),
Rotation (deg), Side, and Component ID. Coordinates measure from the
placement origin, X right and Y up, in millimetres with four decimals.
Bottom-side rows use the generic viewed-from-top convention unless an
assembly profile states otherwise.

Refusal rule: `pcb.export_assembly` refuses while Update PCB still
holds a pending removal, a pending package or pad-map change on a
placed part, or a pending package difference on an unplaced part.
Nothing writes in that case. Apply the reviewed update in the design
skill, then export again.

Check before you export. `project.check_bom` reports missing part
numbers (warning by default), conflicting part data, wrong footprints
after an unapplied package change, and empty required fields. Checks
warn. They never block export. Report warnings in the handoff record.

### Variants

A variant is a named build of the project. It belongs to the project,
not to a board. Commands: `project.create_variant`,
`project.rename_variant`, `project.set_variant_population`,
`project.set_variant_overrides`, `project.set_variant_substitution`,
`project.delete_variant`, and read-only `project.inspect_variants`.
Each edit takes `expected_revision` and forms one undo step when it
changes data. A part the variant marks not fitted behaves as
do-not-populate in that build files. Overrides replace listed fields
for one build only. Substitutions must stay mapping-compatible with
the accepted package. Upstream reports electrical suitability for
substitutions as `not verified`. Keep that caveat in every handoff
that uses a substitution.

### Assembly profiles and orientation

An assembly profile pins per-package rotation and centroid corrections
plus a bottom-side reading convention as immutable content revisions.

1. Pin content with `pcb.set_assembly_profile` (`expected_revision`
   and `content`). New content for an existing identity must carry a
   higher revision. Identical content at the same revision changes
   nothing.
2. Preview adoption with `pcb.preview_assembly_profile` (`board`,
   `profile`, `revision`, `expected_revision`). The preview returns
   before/after adoption, changed corrections, and an acceptance
   digest. It edits nothing.
3. Adopt with `pcb.adopt_assembly_profile` and the preview digest.
   Pinning content alone never changes output. Only adoption changes
   which profile revision the board rows use.
4. Apply at export by naming the adopted profile as
   `assembly_profile` in `pcb.export_assembly`, or by choosing it in
   the BOM table Profile control. A profile the board has not adopted
   refuses export.

Profiles change placement rows only. They change no board geometry and
no fabrication output. Separately, `pcb.check_assembly` runs in any
session scope and warns once per polarized package revision that
shows no pin 1 or polarity mark and states no zero orientation.

## Assembly drawing

`pcb.export_assembly_drawing` returns one vector PDF without editing
the project. Pass `board` and optional `notes_layer` (a User layer of
the board). The reply `file` record holds the suggested name
(`<project>-Assembly_Drawing.pdf`), `encoding: "base64"`, and base64
`contents`. The reply `sides` lists drawn sides in page order. Decode
and write the file yourself. The command runs in read-only sessions.

Each populated side gets one A4 landscape page, top first. The bottom
page shows the view from below, mirrored, with that title. Reference
designators print as searchable text. The command refuses when the
board holds no closed Board Outline, when no part is placed, or when
`notes_layer` is not a User layer. Do-not-populate parts and variant
choices carry no marks on the drawing (upstream `Not yet available`
list). State that limit in the handoff when a build uses DNP parts or
variants.

## Command discipline for export work

- Discover schemas at session start with `list_commands`
  (`detail: false`) and `describe_commands` in batches. Read
  `command_api_version` and `catalog_revision` from the live reply.
  Docs report version 3 at fetch time. Pin the version on scripted
  calls when reproducibility matters. Contract details live in
  upstream `docs/automation/command-api.md` and session rules in
  `docs/automation/headless-mcp.md`.
- Send `expected_revision` on every edit command, including profile
  and variant edits. Query and export commands still report the
  session revision. Record that revision beside every output set.
- Branch on error `code`, never on message text. Export-relevant codes
  include `invalid_params` (bad configuration, unknown layer, unadopted
  profile), `unavailable` (no closed outline, pending fill state,
  stale file state), `out_of_scope` in read-only sessions, and
  `stale_revision` on edits.
- Keep the returned bytes exact. File contents, manifest records, and
  the drill chart describe one captured board state. Report the
  manifest digests from that capture. Do not recompute digests from
  re-saved copies.

## Handoff record

Report these items with every export. An export without this record
is unfinished work.

1. Board identity, session revision, and the design-check fingerprint
   from gate 4.
2. Placement origin used, with its anchor kind and resolved point.
3. Option set: bare fabrication only, or any of Gerber X3 assembly
   layers and IPC-D-356A test netlist, plus fabrication profile result
   when gate 6 ran.
4. Recipe identity when a saved recipe ran, or inline configuration
   summary when it did not.
5. Manifest digests and the drill chart summary (tool count per
   plating, hole counts).
6. Connectivity verdict with open, short, and missing-pad counts.
   Attach the full reply on any verdict other than `match`.
7. BOM build: Base or variant name, profile adoption state, DNP and
   exclusion counts, and every `project.check_bom` warning.
8. Every file the caller wrote, with path and byte size.

Never report fabrication readiness, assembly readiness, or electrical
suitability from export success alone. Upstream checks and exporters
do not establish manufacturing readiness, and substitution checks
cover package mapping only.

## Limits and uncertainties

- The fabrication manifest identifies member bytes, not a board
  revision. Keep the handoff record with the files to bind them.
- The Outline Gerber omits slot contours. Straight slots appear in
  drill output as routed slots.
- Connectivity verification covers the file set PCBCraft writes. It
  treats every plated hole as a through hole and misses inner-layer
  only pads, per upstream limits.
- Variant population choices cover fitted versus not fitted only.
  Substituted values and parts stay manager-verified by a person.
- Smoke status: pending. This protocol is grounded in upstream
  documentation fetched 2026-12-15. No local `pcbcraft-cli` run backs
  these steps yet. The first operator run SHALL export the bundled
  dual-LED or sensor-node example in a read-only headless session,
  write the returned files, and record the connectivity verdict in
  the change evidence before any export step is called verified.

## References

- Tangency Labs. (2026). *PCBCraft* [Computer software]. MIT OR
  Apache-2.0. https://github.com/tangency-labs/pcbcraft — start at
  `README.md`, then `docs/capabilities/manufacturing.md` and
  `docs/manufacturing/fabrication-mcp.md`.
- Macro-plan (local planning document, sections 2, 5 Fase 2C, 6.4, and
  12.2): places this skill in `schematics-pcb-design-toolkit` and
  excludes the `pcbcraft-gpl` line.
