# logistics-audit-reverse — protocol

Tags: [LEAN·REV]

## Purpose

Audit reverse logistics flows: returns, damaged goods, supplier
returns, and reusable transport assets. The audit traces each
return lot to a decision. It checks transport use on return legs.

## Use when

- A user asks how to audit reverse logistics or devoluciones.
- A user asks where returned goods go after intake.
- A user asks how to use return trips without empty running.
- A user asks for a returns ratio or return-cause report.

## Inputs

Ask for the data below. Do not invent missing values.

- Forward flow map or step list, if one exists.
- Return records: date, lot, quantity, reason, source party.
- Disposition rules the user operates today, if any.
- Return transport legs with load and vehicle, if recorded.
- Quarantine or repair area rules, if the site defines them.

## Method

1. Map the forward flow first. Reverse entry points only make
   sense against the forward steps. Use
   `logistics-map-value-stream` for the base map.
2. List every reverse entry point. Working set: client return,
   damaged item at receipt, supplier return, reusable packaging
   or transport asset. Damaged-item returns toward supplier stock
   appear in the warehouse source (`YmG9MxCfdmM` 47:13–47:21).
3. Trace each return lot end to end. Lot records anchor the trace
   (`coceRUnQW8w` 11:23). One record per movement keeps the chain
   (`coceRUnQW8w` 8:45).
4. Classify the disposition per lot. Closed list: return to stock,
   repair or rework, return to supplier, disposal by owner order.
5. Check rework as waste. Waiting and rework sit in the lean
   waste catalog (`XSKLHTkH2Mw` 17:00, 20:08, §11).
6. Audit transport on return legs. The transport source defines
   reverse logistics as better use of transport capacity
   (`fotRYY5cPvM` 58:51–58:58). Check load fill per return leg.
   Load cubication defines usable fill (`fotRYY5cPvM` 60:57).
7. Compute working ratios. Label them as derived measures:
   - Return rate = returned units / delivered units, per period.
   - Return-leg fill = return load / usable vehicle capacity.
8. Report causes Pareto-style by count and value. Propose one
   corrective action per top cause, with a human owner.

## Outputs

- Reverse flow map with entry points and disposition paths.
- Return lot trace table with final disposition per lot.
- Cause report with return rate and return-leg fill per period.
- Corrective action list with owner and evidence per action.

## Guardrails

- A human handles returned goods. This skill audits records and
  decisions. It never moves stock by itself.
- Never order disposal, destruction, or resale of returns. A
  human owner decides disposition per lot.
- Quarantine damaged or expired returns at once. Escalate the
  lot to its accountable human before any stock movement.

## Source gap

Macro-plan §5 Fase 1 maps PL1#10, a reverse-logistics video, to
this skill. No subtitle file for PL1#10 exists in
`/tmp/opencode/yt/subs/`. The method above rests on
`fotRYY5cPvM`, `YmG9MxCfdmM`, `XSKLHTkH2Mw`, and `coceRUnQW8w`. It
invents no timestamps for PL1#10. Ratios in step 7 are labelled
derived measures, not transcript definitions.

## Sources

| Video | Timestamp | Paraphrased insight |
|---|---|---|
| `fotRYY5cPvM` | 58:51 | Reverse logistics uses transport capacity better. |
| `fotRYY5cPvM` | 60:57 | Cubication defines usable load fill. |
| `YmG9MxCfdmM` | 47:13 | Damaged returns go back toward supplier stock. |
| `XSKLHTkH2Mw` | 17:00 | Waiting and rework are catalogued waste. |
| `coceRUnQW8w` | 8:45 | One record per movement controls the chain. |

## Cross-references

- `logistics-map-value-stream` for the forward-flow base map.
- `warehouse-reconcile-receipts` for damaged-goods intake.
- `transport-plan-routes` for return-leg planning.
- `freight-calculate-costs` for return-leg cost treatment.
