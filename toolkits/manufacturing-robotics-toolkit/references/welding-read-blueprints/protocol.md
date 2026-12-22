# welding-read-blueprints — protocol

Read the welding symbols on a blueprint or workshop plan, fix the
symbol system first, transcribe every field, and only then interpret
the weld requirement or compare it with the welds in a SolidCraft
model. Standards in scope: ISO 2553:2019 (systems A and B) and AWS
A2.4:2020, as implemented in upstream
`tangency-labs/solidcraft` (branch `main`, MIT OR Apache-2.0)
`docs/weld-symbols.md` and `docs/weld-tool.md`. Neighbours in this
toolkit: `cad-draft-workshop-plans` (the sheet the symbol sits on)
and `solidcraft-model-parts` (the model cross-check). This protocol
vendors no SolidCraft code and copies no standard artwork.

## When to use

- The user asks what a weld symbol on a blueprint means, or asks for
  a transcription of a welding callout.
- A fillet, butt or intermittent weld size, length or pitch must be
  read before a part is modelled, quoted or inspected.
- Model welds in a SolidCraft design must be checked against the
  blueprint requirements.

Do not use for: designing a weld procedure (WPS qualification is a
separate engineering task), certifying a symbol against every clause
of ISO 2553 or AWS A2.4, or placing weld symbols on a sheet. Sheet
placement is planned upstream (`drawing.weld`, planned, in
`docs/features.md`).

## Start the tool (cite: `docs/weld-tool.md`, `docs/mcp.md`)

```sh
solidcraft-cli commands --id weld.create             # schema first
solidcraft-cli mcp --headless --in frame.sc          # open the model
```

Model-side commands used for the cross-check (`docs/weld-tool.md`):

```json
{"command": "weld.create", "params": {"weld_type": "fillet", "size": {"a": "3 mm"}, "face": "convex", "field_weld": true}}
{"command": "weld.status", "params": {"id": 42}}
{"command": "weld.export", "params": {"format": "json"}}
{"command": "weld.export", "params": {"path": "welds.csv", "format": "csv", "with_status": true}}
{"command": "weld.execution_class", "params": {}}
```

**Rule: discover the schema first.** Run `solidcraft-cli commands
--id weld.create` or MCP `describe_command`. The input and output
schemas are published through `engine.describe`
(`docs/weld-tool.md`). Only `weld.create` and `weld.delete` appear
in the `docs/features.md` `weld.*` table. The other commands above
are documented in `docs/weld-tool.md`. Confirm each one on the
installed binary before sending it.

## Workflow

### 1. Fix the system before reading any size (`docs/weld-symbols.md`, Drawing and convention choices)

Ask, in this order:

1. **Which system?** ISO 2553:2019 system A, ISO 2553:2019 system B,
   or AWS A2.4:2020. The record must carry an explicit edition.
   There is no drawing-wide default and no silent conversion.
2. **Which side is which?** System A: arrow side on the continuous
   reference line, other side on the dashed identification line
   (above or below). System B and AWS: arrow side below the single
   line, other side above. Side meaning in ISO A follows line
   identity, even when the dashed line moves below.
3. **Units and lettering?** Millimetres on the sheet. Note the
   decimal marker and grouping the drawing uses, because ISO labels
   and AWS labels format the same numbers differently.

State the answers at the top of the transcription. Every later
field depends on them.

### 2. Transcribe the symbol field by field (`docs/weld-symbols.md`, Contract)

Fill one row per weld symbol. Never fill a missing field by guess.
Missing dimensions are not autofilled upstream, and neither are they
here. Flag each absent field as absent.

| Field | Read as | Notes |
|---|---|---|
| Elementary shape | fillet (triangle), square butt, single-V butt | The only supported shapes in the record. Other groove shapes save a null symbol upstream. |
| Arrow side | type, size, length or spacing, contour | Below or dashed, per step 1. |
| Other side | same fields, or empty | Empty means one-sided. |
| Size meaning | ISO fillet `z` leg or `a` throat. AWS fillet leg, no prefix. Deep throat: both `total` and `nominal`, total greater than nominal. | Values are never converted between size meanings. A leg size is not a throat size. |
| Butt penetration | numeric penetration, or absent | Absent normally means full penetration for a butt symbol, unless other information governs. Say so explicitly. |
| Length | continuous joint length, or intermittent fields in step 3 | A missing length normally means the joint length. Flag it. |
| Contour | flush (straight face), convex or concave | ISO calls the straight face flush. AWS distinguishes flat fillet faces from flush groove faces. No finishing operation is inferred. |
| All-round mark | circle at the elbow | Yes or no. |
| Field weld mark | filled flag at the elbow | Yes or no. Field weld means site weld, not shop weld. |
| Tail | text, exactly as written | Process, WPS or quality reference. The tail is author supplied. It is not a validated catalogue. |

### 3. Read intermittent welds by system (`docs/weld-symbols.md`, Contract and Drawing and convention choices)

- One-sided elements are intermittent. Matching elements on both
  sides form a chain arrangement.
- **ISO label:** `n×length (gap)` with a count, or `length (gap)`
  without. The number in parentheses is the **clear gap**: centre
  pitch minus element length. Three 50 mm elements at 100 mm centre
  pitch read `3×50 (50)`. Report both numbers: elements, length,
  gap, and the derived centre pitch (length plus gap).
- **AWS label:** `length-pitch`, centre to centre, for example
  `50-100`. Counted AWS fillet callouts are rejected upstream. They
  are not converted silently. If a sheet shows one, flag it as a
  drafting query.
- Intermittent pitch must exceed element length. Two-sided chain
  arrangements require matching length, pitch and optional count.
  Staggered patterns, all-round intermittent notes, intermittent
  butt welds and a continuous weld paired with an intermittent weld
  are unsupported in the record. Name them as unsupported, with the
  sheet text quoted.
- Count bounds in the record (2 to 65535) are implementation limits,
  not manufacturing rules. Do not present them as shop rules.

### 4. Read size and process details (`docs/weld-tool.md`, `docs/weld-symbols.md`)

- Fillet sizes: ISO `z` is leg length, `a` is throat. Deep
  penetration stores both total and nominal throat. Unequal legs
  (`z1`, `z2`) save a null symbol upstream, with a panel hint. Read
  them as text, and flag that no symbol geometry was built.
- Butt grooves: `square` and `v` have supported symbols. Other
  grooves (`bevel`, `u`, `j`, `y`, `hy`, `x`, `k`) save a null
  symbol upstream. Penetration is `full` (omit the size) or
  `partial` (size required).
- Process in the tail: ISO 4063 text, one to three digits, an
  optional variant, several joined by `+` for a hybrid, for example
  `135`, `131-D`, `522+15` (`docs/weld-tool.md`). Transcribe it
  exactly. Do not expand a process number into a procedure claim.
- Manufacturing data that may sit on the weld: position
  (ISO 6947 `PA` to `PK`), quality (`ISO 5817`, `ISO 10042`,
  `ISO 13919-1` or `ISO 13919-2`, level `B`, `C` or `D`), WPS
  reference, NDT methods (`VT`, `PT`, `MT`, `UT`, `RT`) with extent,
  filler designation, preheat and post-weld heat treatment
  (`docs/weld-tool.md`). Transcribe each field that is present.
  Absent fields stay absent.

### 5. Cross-check against the model (`docs/weld-tool.md`, `weld.export`)

```json
{"command": "weld.export", "params": {"format": "json", "with_status": true}}
```

- `weld.export` writes the saved welds as a QA list: JSON by
  default, or CSV. Filters: `ids`, `numbers`, `process`,
  `weld_type`, `statuses`. `with_status: true` rebuilds each weld
  on a copy of the design and reports `built`, `no_longer_fits`,
  `lost`, `ambiguous`, `failed` or `suppressed`.
- JSON shape: `{"format": "solidcraft.weld_qa", "version": 1,`
  `"units": ..., "welds": [...]}`. Every key is always present. A
  value the record does not hold is `null`, never 0.
- CSV shape: one row per side, fixed English column names with units
  in the name. Both rows of a two-sided weld carry the same `id`.
  Count `joint_length_mm` once per `id`.
- Compare field by field against the transcription from steps 2 to
  4: type, side, size meaning and value, length and spacing,
  contour, marks, tail, process, quality and WPS. Report three
  lists: match, differ, absent on one side. A `null` in the export
  against a value on the sheet is a differ, not a match.
- `deposited_length_mm` for an intermittent weld is count times
  element length per side. It is not travel summed over passes.

### 6. Report the reading

1. System, side convention, units and lettering (step 1).
2. Transcription table, one row per symbol (steps 2 to 4). Quote
   sheet text exactly where the sheet is ambiguous.
3. Interpretation in plain words: what weld, where, how big, how
   long or how spaced, which side, shop or field.
4. Assumed defaults, listed. Example: butt penetration absent, read
   as full. Length absent, read as joint length.
5. Unsupported items, quoted. Example: staggered intermittent
   pattern, counted AWS fillet callout, groove without a symbol.
6. Model cross-check lists from step 5, when a design was opened.
7. Open drafting queries for the drawing owner. A query is not a
   guess.

## Honest limits

- **Foundation, not certification.** The weld-symbol record is
  manual requirement data below the user interface. It needs no
  weldment, bead, model or active document, and it carries no sheet
  placement, leaders or view attachment (`docs/weld-symbols.md`
  header). Passing record tests establishes implemented behaviour,
  not standards certification.
- **Provisional proportions.** ISO glyph ratios, the identification
  line pattern and layout clearance are original choices. AWS
  geometry follows the informative Annex C reference profile.
  Font qualification and drafting acceptance remain caller
  responsibilities.
- **No silent conversion.** ISO sizes, AWS sizes, leg and throat
  sizes, and counted or uncounted intermittent labels are never
  converted between systems by this protocol. A conversion the user
  requests must be shown as arithmetic, with both values kept.
- **Semantic text is not a callout.** The upstream `text()` summary
  is a diagnostic transcription. It is not a standards callout, a
  parser format or a compliance claim. The same rule applies to the
  report in step 6.
- **Preference does not reinterpret.** Each weld graphic saves its
  symbol standard. Changing the standard preference does not
  reinterpret existing graphics (`docs/weld-tool.md`). Read each
  weld under its saved standard.
- Twin: `solidcraft-cli` is not installed on every machine, and a
  blueprint may be paper or PDF with no design open. In that case
  deliver steps 1 to 4 and 6, and state that the model cross-check
  did not run. Do not claim `weld.export` output that was not read.

## References (APA)

- International Organization for Standardization. (2019). *ISO 2553:
  Welding and allied processes — Symbolic representation on drawings*.
- American Welding Society. (2020). *A2.4 Standard Symbols for Welding,
  Brazing, and Nondestructive Examination*.
- SolidCraft Team. (2026). *Welding-symbol records*.
  https://github.com/tangency-labs/solidcraft/blob/main/docs/weld-symbols.md
- SolidCraft Team. (2026). *Weld graphics*.
  https://github.com/tangency-labs/solidcraft/blob/main/docs/weld-tool.md
