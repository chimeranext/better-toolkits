# inventory-analyze-turnover — protocol

Tags: [INV·TRN]

## Purpose

Measure how fast stock turns into consumption or sales. Low
turnover ties up cash and invites expiry. High turnover risks
stock-outs. The skill flags both tails for human action.

## Use when

- A user asks for inventory turnover or rotation analysis.
- A user asks which items sit too long in the warehouse.
- A user asks for days of stock on hand per item.
- A user asks where holding cost hides per item family.

## Inputs

Ask for the data below. Do not invent missing values.

- Consumption or sales per item for a defined period.
- Average stock per item over the same period, or snapshots.
- Unit cost per item, if you report in value terms.
- Expiry dates for perishable or date-coded families.
- Opening and closing dates of the analysis period.

## Method

1. Fix one basis and state it. Use value or units. Never mix both
   in one table without labelling each column.
2. Compute turnover rate per item with the working formula below.
   The source links rotation to stock holding cost
   (`YmG9MxCfdmM` 49:21–49:26).
3. Compute days on hand from the rate. Flag items whose cover
   exceeds the class target from `inventory-classify-abc`.
4. Cross-check date-coded families first. Stock near expiry needs
   rotation dates before more intake (`coceRUnQW8w` 3:18–3:24).
5. Separate slow movers by reason. Use: low demand, oversized lot,
   deliberate safety stock, or dead stock. Prevention stock is a
   deliberate concept in the source (`YmG9MxCfdmM` 30:58).
6. Weigh low rotation against margin before any cut. The planning
   source warns that a low-rotation item can still carry margin
   duty (`quNqb4NzBIw` 53:20–53:28).
7. Rank the action list. First expiry risk, then excess value,
   then stock-out risk on fast movers.

Working formulas, derived arithmetic for step 2:

- Turnover = period consumption / average stock.
- Days on hand = period days / turnover rate.
- Excess stock = stock on hand − target cover quantity.

## Outputs

- Turnover table: item, class, rate, days on hand, basis used.
- Flag list: expiry risk, excess value, stock-out risk.
- Action proposals per flag, with owner for the decision.

## Guardrails

- Never order disposal, markdown, or return by agent authority. A
  human decides every exit path for slow stock.
- Never call deliberate safety stock dead stock. Ask the owner to
  state the intent first (`YmG9MxCfdmM` 30:58).
- State the period and basis on every rate you report. A rate
  without a period is not a result.

## Sources

| Video | Timestamp | Paraphrased insight |
|---|---|---|
| `YmG9MxCfdmM` | 49:21 | Rotation links to stock holding cost. |
| `YmG9MxCfdmM` | 30:58 | Prevention stock is deliberate, not excess. |
| `coceRUnQW8w` | 3:18 | Rotation cycles guard against near-expiry intake. |
| `quNqb4NzBIw` | 49:03 | Planning focuses effort on rotating product. |
| `quNqb4NzBIw` | 53:20 | Low rotation can still serve a margin target. |

## Cross-references

- `inventory-classify-abc` for class targets and cover levels.
- `inventory-count-cycle` for record accuracy before analysis.
- `production-plan-master` (not yet in repo. Fase 2 SSOT in
  manufacturing) for the master-plan view of rotation.
