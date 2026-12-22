# logistics-map-value-stream — protocol

Tags: [LEAN·VSM]

## Purpose

Map a logistics flow as one value-stream artefact. The map joins
client, suppliers, process steps, times, and indicators. A plain
flowchart shows steps only. This skill shows value and waste.

## Use when

- A user asks for a value stream map of a logistics process.
- A user asks which logistics steps add value and which do not.
- A user asks where waiting time or excess stock hides.
- A user asks to compare a flow diagram with a VSM map.

## Inputs

Ask for the data below. Do not invent missing values.

- Process scope: start event, end event, and client.
- Step list with owner per step, if the user knows it.
- Times per step: process time and waiting time, if recorded.
- Stock levels between steps, if recorded.
- Receipt and dispatch records for evidence (`coceRUnQW8w` 8:45).

## Method

1. Frame the map against a flowchart. The source thesis: the
   value-stream map is more complete than a flow diagram (§11,
   `XSKLHTkH2Mw` 0:39). It carries client, suppliers, times, and
   indicators in one artefact.
2. Draw the chain from supplier to client. Include both ends.
   The value chain model joins company, client, and supplier
   chains (`XSKLHTkH2Mw` 2:41–2:53).
3. List each process step in flow order. Keep one row per step.
4. Classify each step as value-adding or not. The classification
   is the core of the method (`XSKLHTkH2Mw` 11:34, §11).
5. Attach time and stock data per step. Use records where they
   exist. Mark missing data as missing, never as zero.
6. Run the waste pass per step. Check at least: excess inventory,
   waiting time, and rework (`XSKLHTkH2Mw` 17:00, 20:08, §11).
   Also check non-essential transport and motion without value
   (`XSKLHTkH2Mw` 16:58–18:13).
7. Flag waste pushed upstream. The map exposes how a company
   transfers burden to its supplier (`XSKLHTkH2Mw` 3:55, §11).
8. Propose improvement hypotheses per waste tag. A human approves
   each hypothesis before any process change.

## Outputs

- Value-stream map: steps, owners, times, and stock between steps.
- Value classification per step with the reason stated.
- Waste tag list per step, with evidence source per tag.
- Improvement hypothesis list ranked by waste found.

## Guardrails

- A human walks the process. This skill builds the map from
  records and observation notes. It does not observe by itself.
- Never delete a compliance or safety step by agent authority.
  Classify it, then escalate the decision to its owner.
- Never present missing time data as zero waste. Absence of data
  is a finding, not a clean step.

## Sources

| Video | Timestamp | Paraphrased insight |
|---|---|---|
| `XSKLHTkH2Mw` | 0:39 | VSM beats a flowchart: times and indicators included. |
| `XSKLHTkH2Mw` | 3:55 | Maps expose burden pushed onto suppliers. |
| `XSKLHTkH2Mw` | 11:34 | Value versus non-value is the core split. |
| `XSKLHTkH2Mw` | 17:00 | Waste list: excess stock, waiting, rework. |
| `XSKLHTkH2Mw` | 20:08 | Unneeded motion wastes process time. |

## Cross-references

- `logistics-audit-reverse` for the return-flow extension.
- `warehouse-operate-storage` for storage steps on the map.
- `transport-measure-kpis` for indicators shown on the map.
