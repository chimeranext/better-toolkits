# warehouse-operate-storage — protocol

Tags: [WHM]

## Purpose

Operate warehouse storage as a monitored system. The skill covers
zone assignment, location control, condition checks, and records.
It treats stored stock as an asset with a holding cost.

## Use when

- A user asks how to organize storage zones or locations.
- A user asks for a storage monitoring routine or checklist.
- A user asks why stock deteriorates in storage.
- A user asks how to store product by lot or temperature class.

## Inputs

Ask for the data below. Do not invent missing values.

- Item list with SKU, lot, expiry date, and unit.
- Temperature or condition class per item family.
- Zone list with capacity and current occupancy.
- Receipt and dispatch records for the last period.
- Equipment list with calibration or maintenance dates.

## Method

1. Split storage into zones by condition need. Temperature class
   drives the split in the source process (`coceRUnQW8w` 12:52).
2. Assign each lot to one recorded location. Lot numbering is a
   storage axis in the source process (`coceRUnQW8w` 11:23).
3. Record each receipt and each dispatch. Records are the control
   mechanism in the source process (`coceRUnQW8w` 8:45).
4. Check expiry and rotation dates at put-away. Stock close to
   expiry needs a rotation plan first (`coceRUnQW8w` 3:18).
5. Monitor conditions on a fixed schedule. Monitoring means upkeep
   of conditions, not only counting (`coceRUnQW8w` 23:55, §11).
6. Track calibration and maintenance dates per equipment item.
   The source process closes with upkeep routines (`coceRUnQW8w`
   19:43, 22:23).
7. Place fast-moving stock near dispatch. Inventory is an asset
   with preparation cost (`YmG9MxCfdmM` 7:47, 15:54, §11).
8. Review safety stock for volatile demand. The source treats
   prevention stock as a central concept (`YmG9MxCfdmM` 30:58).
9. Close the loop at dispatch to the client. The warehouse effect
   shows at the client (`YmG9MxCfdmM` 52:52, §11).

## Outputs

- Zone and location register, one row per lot.
- Condition monitoring log with date, zone, reading, and checker.
- Exception list: expired, near-expiry, or out-of-range lots.
- Put-away decisions with location and rotation instruction.

## Guardrails

- A human moves stock and maintains equipment. This skill plans
  and records. It does not move physical goods.
- A temperature excursion needs human escalation at once. The
  agent never certifies regulatory compliance for stored goods.
- Do not put away stock without a lot and expiry record.
- Do not widen a temperature range without owner approval.

## Sources

| Video | Timestamp | Paraphrased insight |
|---|---|---|
| `coceRUnQW8w` | 0:47 | Reception splits in technical and logistic checks. |
| `coceRUnQW8w` | 8:45 | Each receipt and dispatch needs a record. |
| `coceRUnQW8w` | 11:23 | Storage organizes by lot number. |
| `coceRUnQW8w` | 12:52 | Temperature class drives storage conditions. |
| `coceRUnQW8w` | 23:55 | Poor storage pays off in deterioration. |
| `YmG9MxCfdmM` | 7:47 | Inventory is an asset, not dead stock. |
| `YmG9MxCfdmM` | 30:58 | Prevention stock is a central operating concept. |
| `YmG9MxCfdmM` | 52:52 | Warehouse performance closes at client delivery. |

## Cross-references

- `warehouse-reconcile-receipts` for intake reconciliation.
- `inventory-classify-abc` for class-based storage priority.
- `logistics-supply-chain` for import and inventory background.
