# inventory-classify-abc — protocol

Tags: [INV·ABC]

## Purpose

Classify stock by ABC value priority. Each class then gets its own
stock policy. The policy sets review rhythm and minimum and maximum
levels. The 80/20 Pareto view decides where to look first.

## Use when

- A user asks for an ABC or Pareto inventory classification.
- A user asks for minimum and maximum stock levels per item.
- A user asks which items deserve tighter control first.
- A user asks how often to review each inventory class.

## Inputs

Ask for the data below. Do not invent missing values.

- Item list with SKU, annual demand, and unit cost.
- Lead time per item or per supplier, in days.
- Current stock on hand per item.
- Service target or stock-out tolerance, if the user sets one.
- Review period the user already operates, if any.

## Method

1. State the inventory policy before any numbers. The source video
   opens with policy setting (`NqIVRKitMYw` 0:35, §11).
2. Compute annual usage value per item. Multiply annual demand by
   unit cost. This arithmetic is the working basis below.
3. Sort items by annual usage value, high to low. Add cumulative
   share of total value per item.
4. Mark class A at the head of the ranking. The source orients
   attention with the 80/20 rule (`NqIVRKitMYw` 2:36).
5. Mark class B next and class C last. State the exact cut-off
   values you use. The source gives the 80/20 orientation. It does
   not fix universal cut-offs, so declare yours.
6. Derive minimum and maximum per class. Use lead time and cost as
   inputs (`NqIVRKitMYw` 1:05). Each class carries its own minimum
   and maximum policy (`NqIVRKitMYw` 0:39).
7. Set review rhythm per class. The source weighs review periods
   of six or twelve months (`NqIVRKitMYw` 0:35–0:54, §11).
8. Cross-check critical low-value items with a human. A cheap item
   can still stop production. Flag it for a criticality override.

Working formula for step 6. Agree it with the user before use:

- Minimum stock = demand during lead time + safety stock.
- Maximum stock = minimum stock + planned order quantity.
- Safety stock needs demand variability data. Without that data,
  state the assumption in writing next to the result.

## Outputs

- ABC table: SKU, annual value, cumulative share, class.
- Policy table: class, review rhythm, minimum, maximum.
- Exception list: critical items outside their value class.
- Assumption note for every derived level.

## Guardrails

- Never present your cut-off values as a source rule. Declare them
  as policy choices for the user to approve.
- Never hide a critical cheap item inside class C. Surface it.
- Reclassify on the review rhythm. Stale classes mislead counts.

## Sources

| Video | Timestamp | Paraphrased insight |
|---|---|---|
| `NqIVRKitMYw` | 0:35 | Inventory policy comes before level numbers. |
| `NqIVRKitMYw` | 0:39 | Each ABC class carries minimum and maximum levels. |
| `NqIVRKitMYw` | 1:05 | Lead time and cost drive stock levels. |
| `NqIVRKitMYw` | 2:36 | The 80/20 view orients the first look. |
| `quNqb4NzBIw` | 47:08 | Production planning also uses ABC inventory views. |

## Cross-references

- `inventory-count-cycle` for class-based count frequencies.
- `inventory-analyze-turnover` for rotation after classification.
- `demand-forecast-plan` (not yet in repo. Fase 2 SSOT in
  manufacturing) for forecast inputs to min/max levels.
