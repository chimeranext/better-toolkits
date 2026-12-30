# excel-model-financials — protocol

## Source

Subordinate contract `fin-hr` (Wave 4-O): skill name
`excel-model-financials`; FIN ops bounded to spreadsheet/document tools via
existing MCPs (`gwscli`/Notion); no real payments; human sign-off for every
step with legal or financial effect. Macro-plan puesto mapping for the FIN
skills (puestos 6/9/18/19) is not verifiable from this repository — see the
traceability table in
`openspec/changes/add-business-ops-toolkit/design.md`. This protocol claims
no macro-plan function beyond the contract scope statement.

## Purpose

Build, extend, scenario-copy, and check a financial model in a spreadsheet,
so a human can review assumptions and results before any decision use.

## Preflight

1. Confirm the model purpose and audience with the user (internal review,
   investor discussion, hiring-cost scenario). Record the answer in the
   model record (step 8).
2. Locate the workbook: `gwscli drive search_files --query "title contains '<name>'"`.
   Verify flags with `gwscli drive search_files --help` first, per
   `shared/references/gdrive-howto/protocol.md`.
3. Confirm the sheet-write surface: check `gwscli sheets --help` (or the
   installed equivalent). If no sheet-write action exists, work on a local
   CSV/XLSX artifact, upload with `gwscli drive create_file`, and record
   "sheet-write verification pending" in the model record.
4. No smoke test against a live workbook has been run for this protocol.
   State that in the first run report.

## Checklist

1. Create or copy the workbook. Never overwrite the base model to make a
   scenario; a scenario is a copy named `<model>-scenario-<label>-<date>`.
2. Guarantee three areas: `Inputs` (assumptions only), `Calculations`
   (formulas referencing Inputs), `Checks` (pass/fail per check).
3. Each total is a formula. Hard-coded totals in Calculations are a defect;
   move the value to Inputs with a source note (document, date, owner).
4. Each assumption cell gets a source note: source document or statement,
   date, and the human who supplied it. Unsourced assumptions are flagged
   in Checks, not hidden.
5. Checks block at minimum: balance or tie-out where the model has one,
   non-negative cash/headcount where applicable, no input cell without a
   source note, scenario copy differs from base only in Inputs.
6. Format currency, percent, and date cells as such; freeze the header row;
   keep units in the column header (USD, %, headcount).
7. Read back the produced ranges and report check results verbatim. A
   failed check blocks the "ready for review" state.
8. Write the model record (Notion page or sheet tab): purpose, version,
   date, scenario label, assumption sources, check results, sign-off state.

## Sign-off gate

- State after step 8: `prepared / pending-sign-off`.
- External distribution (investors, lenders, partners) or use as the basis
  for a spend, hire, or pricing decision requires a declared sign-off:
  approver, date, model version, evidence link.
- The bot never files taxes, submits loan or grant applications, or
  presents the model as investment advice.

## Records written

- Workbook scenario copy + model record (purpose, version, sources, checks,
  sign-off state). No record is written outside the workspace tools above.

## Explicit non-actions

- No tax filing, loan application, or regulatory submission.
- No hard-coded totals presented as computed results.
- No overwriting the base model in place for a scenario.
- No external sharing without the sign-off record.

## Verification

- Re-read the Checks area after writing; attach the read-back to the model
  record. Before first live use on a real workbook, run one dry scenario
  and record whether the sheet-write surface worked or the local-artifact
  fallback was used.
