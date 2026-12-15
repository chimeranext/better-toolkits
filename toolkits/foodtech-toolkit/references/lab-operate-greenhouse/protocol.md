# lab-operate-greenhouse — protocol

## Purpose and source evidence

Checklist assistance for the physical operation of a greenhouse /
urban-horticulture laboratory. The checklist supports the human
operator; it never operates anything.

Source evidence (Macro-Plan §10/§10.1):

- Puesto 8 (urban horticulture laboratory operator) — body with
  text (same source as `hydroponics-manage-nutrients`). Evidenced
  functions: support for design, implementation, and maintenance
  of controlled-environment cultivation systems; help with
  nutrient solutions and substrates; assistance in vegetable
  production; participation in integral solid-waste management in
  the laboratory; analysis and data capture for R&D.

Note on residues: puesto 8 body mentions laboratory solid waste.
Macro-Plan Fase 9 deleted the standalone residues skill (its
greentech source, puesto 14, is a stub). This protocol therefore
carries residues only as one `[human]` checklist line routed to
the responsible professional. It creates no greentech skill and
claims no waste-management coverage.

## Bot / human boundary

Bot may prepare (drafts only):

- Daily/weekly operation checklists from a routine the
  professional dictates (task list shape, order blanks, tick
  boxes, time fields).
- Blank observation logs: system identifier, observer, time,
  reading or observation, deviation flag.
- Draft task sequences for a work session (setup, rounds,
  sampling support, cleaning, shutdown) as ordered lists for the
  operator to follow or correct.
- Draft deviation/escalation notes from human-entered
  observations ("area X reported Y at time Z; routed to [role]").

Requires a human professional in planta:

- Execute every physical task: handle plants, substrates,
  solutions, tools, and waste; operate irrigation, climate, and
  lighting systems; maintain and repair installations.
- Take readings and samples, judge plant state, and decide every
  corrective action.
- Own laboratory safety: chemical storage and handling, hygiene,
  access, and waste disposal under local rules.
- Supervise the work session on site. No step of this protocol
  runs unattended by instruction of the bot.

## Checklist

1. `[bot]` Prepare the session checklist template (areas, tasks,
   order blanks, time and operator fields).
2. `[human]` Set the session scope and order. Confirm who is
   present and responsible.
3. `[human]` Execute setup and first rounds. Tick items only
   after doing them; enter observations in the log.
4. `[bot]` On human-entered observations, draft the deviation
   list and route each item to the role the human names.
5. `[human]` Act on deviations in planta and record the action
   and decider.
6. `[human]` Handle solid waste per the site procedure. This
   checklist line is a reminder to route, not a waste procedure.
7. `[bot]` Assemble the session record from the human-completed
   checklist and log.
8. `[human]` Review the record, note open items, and complete
   the sign-off block below.

## Limits

- The bot SHALL NOT operate, schedule, or trigger any equipment,
  irrigation, lighting, or climate system.
- The bot SHALL NOT instruct a person to perform a physical task.
  Checklist items are reminders for a present, responsible
  operator.
- The bot SHALL NOT set environmental set-points, irrigation
  schedules, or work assignments.
- Completion of a checklist by the bot (without human ticks and
  entries) SHALL NOT be presented as an operated session.

## Uncertainty

- Puesto 8 evidences support functions in one laboratory context.
  Equipment, crops, staffing, safety norms, and waste streams of
  any specific site are unevidenced here and must come from that
  site's own procedures.
- The waste line reflects one body sentence in puesto 8. Greentech
  scope, certifications, and residues practice remain out of
  scope until the Fase 9 promotion criterion is met (a greentech
  description with a complete body).

## Sign-off

Unsigned = draft only. This block does not certify that any
session ran, and authorizes no physical task.

- Professional name:
- Credential / role:
- Date:
- Scope reviewed (session date, checklist and log version):
- Signature:
