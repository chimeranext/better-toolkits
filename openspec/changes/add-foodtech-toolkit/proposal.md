# Proposal

**Change ID:** `add-foodtech-toolkit`
**Domain:** `toolkit:foodtech-toolkit`

## Why

The Macro-Plan (Fase 9) splits two domains that today have no home in
this repo:

- **foodtech** — food production: hydroponics, phytopathology,
  fertilizers, horticultural lighting, greenhouse laboratory work.
- **greentech** — environment: residues, certifications.

Greentech has one job description only (puesto 14), and its body is a
one-line stub. It does not justify a toolkit yet. Foodtech has five
referential skills in the plan, but no toolkit, no catalog entry, and
no protocol text. Each of those roles is classified `Gap` (physical or
domain gap) in the plan: a bot must never present itself as the
executor of nutrient preparation, diagnosis, blend formulation,
lighting installation, or greenhouse operation.

This change scaffolds `foodtech-toolkit` as a **copilot-only**
toolkit: every skill is a thin shim plus a protocol with a checklist.
The bot may prepare checklists, calculation drafts, and record
templates. A named human professional in the plant, the field, or the
laboratory must execute, verify, and sign off. Unsigned output is a
draft, never a covered result.

## What Changes

- New `toolkits/foodtech-toolkit/` with `.claude-plugin/plugin.json`,
  `package.json` (name `@chimeranext/foodtech-toolkit`, `skills`
  catalog field), and `README.md`.
- Five referential skills, each a thin `SKILL.md` shim plus
  `references/<slug>/protocol.md`:
  - `hydroponics-manage-nutrients` (puestos 8/40)
  - `phytopathology-diagnose-crops` (puesto 37; dataset context from
    puesto 11)
  - `fertilizer-formulate-blends` (puesto 35; empty body, title scope
    only)
  - `lighting-design-horticulture` (puesto 39; empty body, title
    scope only)
  - `lab-operate-greenhouse` (puesto 8; physical operation assisted
    by checklists, never executed by the bot)
- README declares the foodtech/greentech split, keeps greentech as a
  referential section with no toolkit yet, and cross-references
  food safety to its SSOT in `assurance-toolkit` [RISK].

## Capabilities

### New Capabilities

- `foodtech-copilot-protocols`: copilot-only protocols for the five
  foodtech skills — explicit bot/human boundary, checklist, limits,
  and professional sign-off in every protocol.

### Modified Capabilities

- None. Root `marketplace.json` registration is the controller's
  step, outside this change.

## Impact

- New toolkit only: `toolkits/foodtech-toolkit/` and this change
  folder under `openspec/changes/add-foodtech-toolkit/`.
- No change to any existing toolkit, shared skill, hook, or MCP
  server.
- No runtime dependency: the skills are markdown protocols. No
  binary, sensor, or actuator is invoked.

## Non-goals

- **Not a foodsafety skill.** `foodsafety-audit-plants` belongs to
  `assurance-toolkit` [RISK] (BPM, RTCA 67.01.31:06, puesto 13).
  This toolkit holds a cross-reference only.
- **Not a greentech toolkit, and no residues skill.** The plan
  deleted `waste-manage-residues` as a standalone skill: puesto 14
  evidences a stub only. Residues stay a referential note.
- **Not autonomous execution.** No skill prepares a nutrient
  solution, diagnoses a crop, mixes a fertilizer, installs a light,
  or operates a greenhouse. Every physical or professional act
  requires the named human in planta.
- **No marketplace registration.** The root `.claude-plugin/
  marketplace.json` entry is the controller's step.
- **No invented scope for empty bodies.** Puestos 35, 37, 39, and
  40 have empty bodies in the Macro-Plan §10.1 dump. Their protocols
  declare title-only scope and open questions; they do not invent
  functions, tools, crops, or targets.

## Success criteria

1. `openspec validate add-foodtech-toolkit --strict` passes.
2. The skills catalog check passes with the five new names in
   `toolkits/foodtech-toolkit/package.json` and five matching skill
   folders on disk (`check-skills-catalog.py`, `check-sss-shims.py`).
3. Each protocol separates, in explicit sections, what the bot may
   prepare (checklists, calculations, drafts) from what requires a
   human professional in planta, and ends with a sign-off block.
4. No protocol prescribes a numeric agronomic target (dose, EC/pH
   set-point, blend proportion, light level) as an instruction; numbers
   appear only as human-supplied inputs to a draft calculation.
5. The README declares the foodtech/greentech split and the
   greentech promotion criterion from Fase 9.
6. Evidence file records files, commands with results, and the
   empty-body uncertainties.
