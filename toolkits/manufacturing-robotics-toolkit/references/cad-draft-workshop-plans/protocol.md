# cad-draft-workshop-plans — protocol

Operate the external SolidCraft binary (`solidcraft-cli`, CLI scripts
or MCP) to draft a workshop plan — a production drawing sheet — from
a model: sheet setup, views, dimensions, notes and hole callouts,
then `drawing.check` and a sheet export. Upstream:
tangency-labs/solidcraft (branch `main`, MIT OR Apache-2.0).
Neighbours in this toolkit: `cad-cam-handoff` (what a shop needs in
a quote package), `dfm` and `tolerances-fits` (the manufacturing
rules the plan must respect), and `solidcraft-model-parts` (the
model the plan describes). This protocol vendors no SolidCraft code.

## When to use

- The user asks for a workshop plan, production drawing, sheet or
  plan from a CAD model, for a machine shop, a weld shop or a print.
- A model is finished and needs dimensions, views and notes on
  sheets before it is handed off.
- A drawing must be checked and exported to PDF, SVG, PNG or DXF.

Do not use for: modelling the part (see `solidcraft-model-parts`),
exporting the solid itself (STEP, IGES, 3MF and STL are
`file.export` paths in `docs/features.md` Files panel), or reading
weld symbols on an existing blueprint (see
`welding-read-blueprints`).

## Start the tool (cite: `docs/mcp.md`, `docs/building.md`)

```sh
solidcraft-cli commands --id drawing.create          # schema first
solidcraft-cli commands --id drawing.view.base
solidcraft-cli mcp --headless --in plate.sc          # headless session
solidcraft-cli mcp --connect 127.0.0.1:7878          # bridged to a running app
```

**Rule: discover the schema first, and separate shipped from
planned.** Run `solidcraft-cli commands --id <id>`, MCP
`describe_command`, or MCP `find_commands {query: "drawing"}`. The
`docs/features.md` `drawing.*` table lists some ids twice: once
without a marker, and a sibling with a `planned` marker and an issue
link. Use only the unmarked id. Treat every `.planned` sibling as
not shipped. The binary schema decides.

## Workflow

### 1. Open the model and list drawings (`docs/features.md` `drawing.*` panel)

```json
{"command": "drawing.list", "params": {}}
{"command": "drawing.status", "params": {}}
{"command": "drawing.inspect", "params": {}}
```

- Start from a model that passes the checks in
  `solidcraft-model-parts`. A plan drawn from a failing feature
  inherits the failure.
- `drawing.status` and `drawing.inspect` report the current sheet
  state. Read them before creating anything, so a second sheet is
  not created by accident.

### 2. Create the sheet (`docs/features.md` `drawing.*` panel, `README.md` Drawings line)

```json
{"command": "drawing.create", "params": {}}
{"command": "drawing.sheet.add", "params": {}}
{"command": "drawing.sheet.set", "params": {}}
{"command": "drawing.set", "params": {}}
{"command": "drawing.properties.set", "params": {}}
```

- `drawing.create` opens a drawing for the model. `drawing.sheet.add`
  adds a sheet. `drawing.sheet.set` and `drawing.set` set sheet and
  drawing settings. Confirm every parameter name with the schema
  check above. Do not guess a paper size key.
- `drawing.properties.set` sets drawing properties such as title and
  number. `drawing.properties.remove` clears one property.
- Templates shrink the setup: `drawing.template.list`,
  `drawing.template.apply` and `drawing.template.save`
  (`docs/features.md` `drawing.*` panel). Apply a template before
  hand-setting a sheet that a shop already standardises.

### 3. Place views (`docs/features.md` `drawing.view.*` rows)

```json
{"command": "drawing.view.base", "params": {}}
{"command": "drawing.view.projected", "params": {}}
{"command": "drawing.view.section", "params": {}}
{"command": "drawing.view.detail", "params": {}}
{"command": "drawing.view.inspect", "params": {}}
{"command": "drawing.view.move", "params": {}}
```

- A base view first, then projected views from it. Add a section
  view where a hidden feature must be dimensioned. Add a detail
  view where a small feature needs a larger scale.
- `drawing.view.standard` places the standard views. `drawing.view.edit`
  and `drawing.view.inspect` correct one view. `drawing.view.move`
  and `drawing.view.move_to_sheet` place it.
- Planned siblings exist for several view kinds, for example
  `drawing.view.base.planned` and `drawing.view.section.planned`.
  They are not shipped commands. Use the unmarked ids above, and
  only after the schema check confirms them on the installed binary.

### 4. Dimension and annotate (`docs/features.md` `drawing.*` rows)

```json
{"command": "drawing.dimension.add", "params": {}}
{"command": "drawing.dimension.from_model", "params": {}}
{"command": "drawing.dimension.inspect", "params": {}}
{"command": "drawing.hole_callout", "params": {}}
{"command": "drawing.note.add", "params": {}}
{"command": "drawing.center_mark.add", "params": {}}
{"command": "drawing.center_line.add", "params": {}}
```

- Dimension from the model where the model carries the size:
  `drawing.dimension.from_model`. Add the remaining driving
  dimensions with `drawing.dimension.add`, and read each one back
  with `drawing.dimension.inspect`.
- Hole callout: `drawing.hole_callout` for the diameter, depth and
  thread note of each hole type. One callout per hole kind, not per
  hole instance.
- Notes: `drawing.note.add`, `drawing.note.edit` and
  `drawing.note.inspect` for general notes, material, finish and
  deburr. Centre marks and centre lines:
  `drawing.center_mark.add` and `drawing.center_line.add`, with
  `drawing.auto_center_mark.set` and `drawing.auto_center_mark.inspect`
  for the automatic marks.
- Balloons for an assembly sheet: `drawing.balloon.add`,
  `drawing.balloon.edit` and `drawing.balloon.inspect`. The parts
  list commands carry a planned sibling. Do not promise a parts
  table from `drawing.parts_list` until the schema check shows the
  unmarked id on the installed binary.

### 5. Check, then export (`docs/features.md` `drawing.*` rows, `README.md` Drawings line)

```json
{"command": "drawing.check", "params": {}}
{"command": "drawing.update", "params": {}}
{"command": "drawing.export", "params": {}}
{"command": "drawing.status", "params": {}}
```

- `drawing.update` refreshes views after a model change.
  `drawing.check` reviews the sheet. Fix every finding, or record
  why a finding stands. A plan with an open check finding is not
  ready to hand off.
- `drawing.export` writes the sheet out. The Drawings line in
  `README.md` states the outputs: PDF, SVG, PNG or DXF. Confirm the
  format parameter with the schema check, then open the exported
  file and look at it. `drawing.print` prints the sheet.
- Revision: `drawing.revise` issues a revision, and
  `drawing.revision.add` records one with a tag
  (`drawing.revision.tag.add`). Record the revision on the sheet
  before export, not after.

## Inputs and outputs

- **In:** a saved `.sc` design that passes `measure` and timeline
  checks, opened headless or bridged (`docs/mcp.md`), plus the
  drawing standard the shop uses (sheet sizes, projection,
  title block).
- **Out:** drawing sheets inside the design, and exported sheet
  files in PDF, SVG, PNG or DXF (`README.md`). The solid export for
  the shop stays a separate `file.export` step. See
  `cad-cam-handoff` for the quote package rule.
- **Units:** model millimetres. Sheet units and scale are sheet
  settings, confirmed with `drawing.set` and `drawing.sheet.set`.

## Verification

1. **Schema first.** Every `drawing.*` id used was confirmed on the
   installed binary in this session. No `.planned` id was sent.
2. **Views present.** `drawing.view.inspect` on each placed view
   returns the expected scale, projection and source bodies. A
   section view shows the cutting plane the shop expects.
3. **Dimensions complete.** Every driving size on the model appears
   once on a sheet: overall sizes, hole positions, wall thickness,
   fillet radii. Read back with `drawing.dimension.inspect`. A size
   that exists only in the model is a missing callout.
4. **Check clean.** `drawing.check` returns no open findings, or
   each finding carries a written reason.
5. **Export opened.** The exported PDF, SVG, PNG or DXF was opened
   after export. Paper size, title block, revision and lettering
   are legible at print size. The file is named with the part
   number and revision.

## Honest limits

- **Planned, not shipped.** `docs/features.md` marks the GD&T
  command (`drawing.gdt`, planned, issue #7257), the sheet weld
  symbol (`drawing.weld`, planned, issue #7259), surface texture
  (`drawing.surface_texture`, planned) and several view kinds with
  `.planned` siblings. Do not place a GD&T frame or a weld symbol
  with them. Write the requirement as a note instead, and say that
  the frame is text, not a placed symbol.
- **Provisional symbol geometry.** Upstream GD&T records and
  weld-symbol records are foundation geometry with drafted original
  glyphs. Standards compliance, font qualification and sheet
  drafting acceptance remain caller responsibilities
  (`docs/drawing-gdt.md` header, `docs/weld-symbols.md` Standards
  references and limits). A transcription is not a compliance claim.
- **Drawing workspace status.** The drawing foundations doc is a
  bootstrap ledger for an in-progress workspace, and it states that
  slices do not establish the full drawing workspace
  (`docs/drawing-foundations.md`, Scope and status). Re-check the
  installed binary catalogue before promising a view kind.
- **Quote package is separate.** A sheet alone is not a handoff.
  The shop also needs the solid file, material, finish, quantity
  and tolerance callouts. See `cad-cam-handoff` in this toolkit.
- Twin: `solidcraft-cli` is not installed on every machine. If the
  binary is absent, say so and stop. Do not claim a sheet was
  drafted or exported.

## References (APA)

- SolidCraft Team. (2026). *Features and command catalogue*.
  https://github.com/tangency-labs/solidcraft/blob/main/docs/features.md
- SolidCraft Team. (2026). *Drawing foundations: first geometry
  slice*. https://github.com/tangency-labs/solidcraft/blob/main/docs/drawing-foundations.md
- American Society of Mechanical Engineers. (2018). *Y14.5 Dimensioning
  and Tolerancing*.
