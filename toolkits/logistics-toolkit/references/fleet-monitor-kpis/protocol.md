# fleet-monitor-kpis — protocol

Tags: [TRN·FLT]

## Purpose

Monitor a fleet with a small set of operating indicators. The set
covers vehicle availability, use, cost per kilometre, and upkeep.
Each indicator must drive a decision. Decoration KPIs get cut.

## Use when

- A user asks which KPIs to track for a vehicle fleet.
- A user asks for a fleet availability or utilization measure.
- A user asks to track maintenance due dates per vehicle.
- A user asks why a fleet dashboard has many unused indicators.

## Inputs

Ask for the data below. Do not invent missing values.

- Vehicle list with plate or unit id and status.
- Operating calendar: working days and hours per unit.
- Kilometres per unit for the period.
- Maintenance plan and last service date per unit.
- Downtime log with cause per unit, if the user keeps one.

## Method

1. Start from decisions, not from available columns. The warehouse
   source warns that some KPIs add nothing (`YmG9MxCfdmM` 43:43).
2. Keep the first set small. The transport source treats key
   indicators as one system (`fotRYY5cPvM` 24:13–32, §11).
3. Define availability per unit. Working formula: available
   unit-days / planned unit-days in the period.
4. Define utilization per unit. Working formula: operating hours
   or kilometres / available capacity in the same period.
5. Define cost per kilometre per unit. Feed it from
   `freight-calculate-costs` variable and fixed inputs.
6. Track preventive maintenance due dates per unit. The transport
   source covers preventive upkeep of units (`fotRYY5cPvM` 49:01).
7. Review on a fixed cadence the user approves. Weekly is a
   working proposal here, not a source rule.
8. Act on excursions with a named owner. A red indicator without
   an owner is wall decoration (`YmG9MxCfdmM` 43:00, §11).

## Outputs

- Fleet KPI table per unit and period, with formulas stated.
- Maintenance due list with date and workshop owner.
- Excursion list with cause hypothesis and action owner.
- Cut list: indicators dropped for adding no decision value.

## Guardrails

- A human maintains and repairs vehicles. This skill monitors and
  schedules. It never certifies a unit as road-safe.
- Never invent downtime causes. Mark unknown causes as unknown.
- Do not add KPIs without a decision each one drives. The source
  position is few and actionable (`YmG9MxCfdmM` 43:43, §11).

## Source gap

Macro-plan §5 Fase 1 maps PL1#7, PL1#8, and PL1#9 to this skill.
No subtitle files for those items exist in `/tmp/opencode/yt/subs/`.
The method above rests on `fotRYY5cPvM` and `YmG9MxCfdmM` only. It
invents no timestamps for PL1#7–#9.

## Sources

| Video | Timestamp | Paraphrased insight |
|---|---|---|
| `fotRYY5cPvM` | 24:13 | Key transport indicators form one system. |
| `fotRYY5cPvM` | 49:01 | Preventive maintenance covers fleet units. |
| `YmG9MxCfdmM` | 43:00 | KPIs are key indicators, by definition. |
| `YmG9MxCfdmM` | 43:43 | Some indicators add nothing and should go. |

## Cross-references

- `transport-measure-kpis` for cross-process KPI design rules.
- `freight-calculate-costs` for cost per kilometre inputs.
- `transport-plan-routes` for dispatch readiness checks.
