# foodtech-copilot-protocols Specification

## Purpose

Copilot-only protocols for food production (foodtech): hydroponics
nutrient management, phytopathology crop diagnosis support,
fertilizer blend formulation support, horticultural lighting
design support, and greenhouse laboratory operation checklists. The
bot prepares checklists, calculations, and drafts. A named human
professional in planta executes and signs off. No skill in this
capability executes a physical, diagnostic, or formulation act.

## ADDED Requirements

### Requirement: Toolkit catalog registration

`toolkits/foodtech-toolkit/package.json` SHALL carry the name
`@chimeranext/foodtech-toolkit` and a `skills` catalog field
(`{source, skills}`) listing exactly the five skill slugs:
`fertilizer-formulate-blends`, `hydroponics-manage-nutrients`,
`lab-operate-greenhouse`, `lighting-design-horticulture`,
`phytopathology-diagnose-crops`. Each catalog name SHALL resolve to
a skill folder on disk, and `.claude-plugin/plugin.json` SHALL
identify the toolkit as `foodtech-toolkit`.

#### Scenario: Catalog matches disk

- **WHEN** the skills catalog gate runs over the repo
- **THEN** every name in the foodtech catalog resolves to an
  existing `toolkits/foodtech-toolkit/skills/<name>/SKILL.md` and
  no foodtech skill folder is missing from the catalog

### Requirement: Shim plus protocol per skill

Each of the five skills SHALL be a thin `SKILL.md` shim (frontmatter,
a `#` title, and one pointer paragraph containing the protocol link
and `(protocol SSOT)`) plus a full protocol at
`references/<slug>/protocol.md` under the toolkit root. The shim
paragraph SHALL state that the skill is a copilot aid and that a
human professional executes and signs off.

#### Scenario: Shim shape gate passes

- **WHEN** the SSS shim gate runs over the repo
- **THEN** all five foodtech shims pass with no new violation and
  every protocol link resolves to its protocol file

### Requirement: Explicit bot/human boundary in every protocol

Each protocol SHALL contain, as separate explicit sections, a list
of what the bot may prepare (checklists, calculations from
human-supplied inputs, drafts, record templates) and a list of what
requires a human professional present in the plant, field, or
laboratory (physical preparation and application, sampling,
diagnosis confirmation, installation, operation). Each checklist
item SHALL be tagged `[bot]` or `[human]`.

#### Scenario: Unsigned draft is not an executed act

- **WHEN** a protocol output (checklist, calculation, or draft
  report) has no completed sign-off block
- **THEN** the output is a draft only and SHALL NOT be presented
  as a prepared solution, a diagnosis, a formula, a lighting
  design, or an operated greenhouse

### Requirement: No prescribed numeric targets

No protocol SHALL prescribe a numeric agronomic target — dose,
concentration, EC/pH set-point, blend proportion, photoperiod, or
light level — as an instruction to apply. Numbers MAY appear as
labeled input fields or as arithmetic over professional-supplied
inputs, with inputs, formula, and units shown and the result
marked DRAFT.

#### Scenario: Calculation draft shows its inputs

- **WHEN** the bot prepares a nutrient, blend, or light calculation
- **THEN** the output names every input and its source (the
  professional who supplied it), shows the formula and units, and
  carries the DRAFT mark until sign-off

### Requirement: Title-only scope for empty-body puestos

`fertilizer-formulate-blends` (puesto 35) and
`lighting-design-horticulture` (puesto 39) SHALL declare in their
protocol that the source body is empty and that scope derives from
the puesto title and the skill name only. `phytopathology-
diagnose-crops` (puesto 37, empty body) SHALL declare the same and
cite puesto 11 only for dataset/annotation context.
`hydroponics-manage-nutrients` SHALL cite puesto 8 body text as
its function source and puesto 40 as title-only. No protocol SHALL
invent functions, tools, crops, or pass criteria that the cited
source does not evidence.

#### Scenario: Empty body stays empty

- **WHEN** a reviewer compares a title-only protocol against the
  Macro-Plan §10.1 dump
- **THEN** every function the protocol claims traces to the puesto
  title, the skill name, or a cited body (puestos 8/11), and the
  uncertainty section lists what remains unevidenced

### Requirement: Sign-off block closes every protocol

Each protocol SHALL end with a sign-off block with fields for
professional name, credential or role, date, scope reviewed, and
signature. The protocol SHALL state that without this block the
output does not cover, approve, or authorize any act.

#### Scenario: Sign-off is the only path to use

- **WHEN** a professional reviews a bot-prepared checklist or
  calculation and enters name, role, date, and scope reviewed
- **THEN** that signed copy is the usable record, and any later
  change to inputs or targets requires a new review and a new
  sign-off

### Requirement: Domain boundaries in the README

`toolkits/foodtech-toolkit/README.md` SHALL declare the
foodtech/greentech split of Fase 9, keep greentech as a referential
section with no toolkit yet, state the greentech promotion
criterion (a greentech description with a complete body, not a
stub), and cross-reference food safety to `assurance-toolkit`
[RISK] as SSOT without creating a foodsafety skill in this
toolkit. The README SHALL NOT claim execution coverage for any
skill.

#### Scenario: Reader finds the boundary, not a claim

- **WHEN** a reader opens the foodtech README looking for residues
  handling or a plant food-safety audit
- **THEN** the README routes residues to the referential greentech
  note and the food-safety audit to assurance [RISK], and states
  that no skill here executes either act
