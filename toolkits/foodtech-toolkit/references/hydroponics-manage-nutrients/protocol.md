# hydroponics-manage-nutrients — protocol

## Purpose and source evidence

Copilot support for hydroponic nutrient management in controlled
environments: record preparation, measurement logs, and calculation
drafts that a responsible professional reviews in planta.

Source evidence (Macro-Plan §10/§10.1):

- Puesto 8 (urban horticulture laboratory operator) — body with
  text. Evidenced functions: support for design, implementation,
  and maintenance of controlled-environment cultivation systems;
  help with nutrient-solution formulation and substrate selection;
  assistance in vegetable production; analysis and data capture
  for R&D.
- Puesto 40 (agronomist, hydroponics emphasis) — title only. Body
  empty (verified §10.1: "VACIO (sin bloques)").

This protocol claims functions only from the puesto 8 body and the
puesto 40 title. It adds no crop, system type, or target of its
own.

## Bot / human boundary

Bot may prepare (drafts only):

- Blank record templates: solution batch sheet, substrate sheet,
  daily measurement log (instrument readings entered by the human:
  e.g. EC, pH, temperature, tank level — fields, not targets).
- Calculation drafts from professional-supplied inputs, with
  inputs, formula, and units shown and the result marked DRAFT.
- Draft checklists for batch preparation steps, substrate
  preparation steps, and measurement rounds, for the professional
  to execute and tick off.
- Draft deviation notes: "reading X, entered by [name] at [time],
  differs from the professional's stated reference" — for review,
  never a correction instruction.

Requires a human professional in planta:

- Prepare, dose, adjust, and apply nutrient solutions and
  substrates. Handle concentrates and stocks.
- Take and enter all measurements; calibrate instruments.
- Choose the crop protocol, its targets, and every corrective
  action. Decide harvest and crop-disposal actions.
- Own chemical safety in the room (storage, mixing order, PPE,
  spills) under local rules.

## Checklist

1. `[bot]` Prepare a blank batch/measurement log with fields for:
   system and tank identifier, date and time, operator name,
   readings taken, and free-text observations.
2. `[human]` State the crop protocol and its reference values in
   writing. The bot does not supply reference values.
3. `[human]` Measure and enter readings; record instrument
   identifiers and calibration state.
4. `[bot]` On request, compute a draft from the entered numbers
   (for example a tank-volume or dilution arithmetic draft). Show
   every input, the formula, and the units. Mark the result DRAFT.
5. `[human]` Decide any adjustment and execute it. Record the
   decision, the actor, and the time in the log.
6. `[bot]` Assemble the session record (inputs, drafts, decisions
   as entered by the human) into a clean draft report.
7. `[human]` Review the full record and complete the sign-off
   block below. Without sign-off the record stays a draft.

## Limits

- The bot SHALL NOT prescribe a dose, concentration, EC/pH
  set-point, feeding schedule, or substrate recipe.
- The bot SHALL NOT instruct a person to prepare, add, or adjust
  anything in the system.
- A calculation draft SHALL NOT be used as a batch instruction.
- The bot SHALL NOT claim that a crop, a system, or a puesto is
  "covered" by this protocol.

## Uncertainty

- Puesto 40 body is empty: functions beyond the hydroponics title
  are unevidenced. In particular, system types, crops, scales, and
  tools for that role are unknown.
- Puesto 8 evidences support-level functions ("help with",
  "assist in"): the protocol does not upgrade them to autonomous
  or solo execution.
- No numeric reference value appears in this protocol on purpose.
  Each site protocol must supply its own, signed by its
  professional.

## Sign-off

Unsigned = draft only. This block does not cover, approve, or
authorize any preparation, adjustment, or crop action.

- Professional name:
- Credential / role:
- Date:
- Scope reviewed (batches, logs, drafts):
- Signature:
