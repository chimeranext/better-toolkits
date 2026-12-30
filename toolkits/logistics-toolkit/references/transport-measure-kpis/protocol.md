# transport-measure-kpis — protocol

Tags: [KPI]

## Purpose

Design transport and logistics KPIs as usable ratios. Each KPI
answers one decision question. Each KPI names formula, source
data, owner, and action threshold before anyone tracks it.

## Use when

- A user asks which logistics KPIs or ratios to measure in Excel.
- A user asks how to measure transport performance with ratios.
- A user asks to prune a KPI list that nobody acts on.
- A user asks for purchasing or transport ratio definitions.

## Inputs

Ask for the data below. Do not invent missing values.

- Decision questions the KPIs must answer, per process area.
- Source data per candidate KPI: cost, km, hours, loads, orders.
- Current spreadsheet or report the user already maintains.
- Thresholds or targets the user already approved, if any.

## Method

1. Write the decision question first. No question, no KPI. The
   warehouse source rejects indicators that add nothing
   (`YmG9MxCfdmM` 43:43).
2. Start with a small set. The source advises starting with
   certain KPIs, then selecting more (`YmG9MxCfdmM` 51:42–51:46).
3. Fill one KPI card per indicator. Fields: name, question,
   formula, source data, period, owner, action threshold.
4. Prefer ratio form for scale-free comparison. Working families:
   - Cost ratio: logistics cost / sales or cost per kilometre.
   - Productivity ratio: loaded volume / usable volume. Load
     cubication defines usable capacity (`fotRYY5cPvM` 60:57).
   - Service ratio: on-time deliveries / total deliveries. This
     family is method design here, not a transcript definition.
   - Fleet ratios: see `fleet-monitor-kpis` for the fleet set.
5. Read the transport indicator system as one set. The source
   treats key indicators jointly (`fotRYY5cPvM` 24:13–32, §11).
6. Use each KPI to catch planning faults. The warehouse source
   ties a KPI deviation to poor planning or forecast
   (`YmG9MxCfdmM` 50:56–51:17).
7. Prune on review. Drop any KPI with no decision in the period.

## Outputs

- KPI card list ready to build in Excel.
- Ratio definitions with numerator, denominator, and period.
- Review note: kept, changed, and dropped indicators.

## Guardrails

- Never invent a target threshold. The user sets targets. The
  agent proposes candidate thresholds only, labelled as such.
- Never report a ratio without period and denominator source.
- A KPI count is not coverage. Few actionable KPIs beat a long
  decorative list. See `YmG9MxCfdmM` 43:00 and 43:43 (§11).

## Source gap

Macro-plan §5 Fase 1 maps PL1#17, PL1#18, PL1#19, and PL1#29 to
this skill. No subtitle files for those items exist in
`/tmp/opencode/yt/subs/`. Ratio families above therefore rest on
`fotRYY5cPvM` and `YmG9MxCfdmM`. The service-ratio family is
labelled method design. It carries no invented timestamp.

## Sources

| Video | Timestamp | Paraphrased insight |
|---|---|---|
| `YmG9MxCfdmM` | 43:00 | KPIs are key indicators by definition. |
| `YmG9MxCfdmM` | 43:43 | Some indicators add nothing. Cut them. |
| `YmG9MxCfdmM` | 51:42 | Start with certain KPIs. Select more later. |
| `fotRYY5cPvM` | 24:13 | Transport key indicators form one system. |
| `fotRYY5cPvM` | 60:57 | Load cubication defines usable capacity. |

## Cross-references

- `fleet-monitor-kpis` for the fleet indicator set.
- `freight-calculate-costs` for cost ratio inputs.
- `inventory-analyze-turnover` for rotation ratios in stock.
