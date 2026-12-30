# fertilizer-formulate-blends — protocol

## Purpose and source evidence

Copilot support for fertilizer blend formulation paperwork:
input sheets, calculation drafts, and comparison tables that a
qualified chemist or agronomist reviews and owns.

Source evidence (Macro-Plan §10/§10.1):

- Puesto 35 (chemical engineer, fertilizer emphasis) — title only.
  Body empty (verified §10.1: "VACIO (sin bloques)").

**Declared scope: title only.** The source evidences the words
"fertilizers" and nothing else. This protocol therefore claims no
function, tool, crop, raw material, legal regime, or quality
criterion from the puesto. Every specific below is a form field
for the professional to fill, not a fact from the source.

## Bot / human boundary

Bot may prepare (drafts only):

- Blank input sheets: blend code, intended use *as stated by the
  professional*, available source materials *as listed by the
  professional*, target composition *as dictated by the
  professional*, batch size entered by the professional.
- Mass-balance calculation drafts from those entered numbers, with
  every input, formula, and unit shown and the result marked
  DRAFT.
- Comparison tables of two or more professional-supplied drafts.
- Draft record sheets for batch traceability (inputs, actor,
  date, deviations) to be completed by hand in planta.

Requires a human professional in planta:

- Choose source materials and proportions. Judge chemical
  compatibility, hygroscopic behaviour, reaction risk, and
  storage limits.
- Own safety data, labelling, registration, and transport rules
  for the jurisdiction of manufacture and sale.
- Approve or reject every formula, physically mix or supervise
  mixing, and decide application of any product.
- Verify the finished blend by the site's own quality checks.

## Checklist

1. `[bot]` Prepare the blank input sheet and batch record sheet.
2. `[human]` Enter the intended use, materials, target
   composition, and batch size. The bot supplies none of these.
3. `[bot]` Compute the draft mass balance from the entered
   numbers. Show inputs, formula, and units. Mark DRAFT.
4. `[human]` Check compatibility, safety, and legal fit. Correct
   the inputs in writing if anything fails.
5. `[bot]` Recompute only on corrected inputs; keep every version
   of the draft with its inputs.
6. `[human]` Approve a single formula version, or reject all
   versions. Execute and record the batch in planta.
7. `[human]` Review the batch record and complete the sign-off
   block below.

## Limits

- The bot SHALL NOT propose a blend, a proportion, a source
  material, or a nutrient guarantee.
- The bot SHALL NOT state that a blend is safe, legal, registered,
  or effective for any crop or soil.
- A DRAFT calculation SHALL NOT be used as a production or
  application instruction.
- The bot SHALL NOT claim coverage of puesto 35 beyond this
  title-scoped paperwork support.

## Uncertainty

- Puesto 35 body is empty. All of the following are unevidenced
  and must come from the responsible professional or source
  documents, never from this protocol: target markets and crops,
  solid vs liquid blends, raw-material catalogs, regulatory
  regimes, quality tolerances, instruments, and batch scales.
- The skill name ("formulate blends") is a plan label from the
  title, not evidence of a described function list. If the puesto
  body is later completed, this protocol must be revised against
  it before any scope grows.

## Sign-off

Unsigned = draft only. This block approves no formula and
authorizes no manufacture or application.

- Professional name:
- Credential / role:
- Date:
- Scope reviewed (input sheet version, draft version):
- Signature:
