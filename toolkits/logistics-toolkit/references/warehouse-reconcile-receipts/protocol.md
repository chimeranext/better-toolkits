# warehouse-reconcile-receipts — protocol

Tags: [WHM·REC]

## Purpose

Reconcile a physical delivery against its documents. The skill runs
two distinct inspections at intake. It records every discrepancy.
It prepares the evidence pack for a human accept-or-hold decision.

## Use when

- A user asks how to receive goods against a purchase order.
- A user asks who checks quality versus quantity at intake.
- A user asks for a receipt checklist or discrepancy log.
- A delivery arrives with damage, shortage, or expiry risk.

## Inputs

Ask for the data below. Do not invent missing values.

- Purchase order or delivery note with SKU and quantity.
- Packing list with lot numbers and expiry dates where relevant.
- Quality certificates or specifications for the item family.
- Required temperature range for the delivery, if any.
- System stock records before the delivery is posted.

## Method

1. Run the logistic inspection first. Count units and match the
   count to the delivery documents (`coceRUnQW8w` 0:45–0:47).
2. Run the technical inspection as a separate check. Verify state
   and quality against certificates (`coceRUnQW8w` 1:48, 2:25).
3. Check temperature at entry when the family needs it. Entry
   temperature is part of the intake check (`coceRUnQW8w` 2:48).
4. Read expiry dates before acceptance. Proximity to expiry is an
   intake fact, not a later surprise (`coceRUnQW8w` 4:52).
5. Record the receipt per lot number. Lot records anchor later
   rotation and traceability (`coceRUnQW8w` 11:23).
6. File one record per receipt and per dispatch. Records are the
   control mechanism (`coceRUnQW8w` 8:45).
7. Match three sources: expected, physical, and system. Classify
   each gap as shortage, damage, temperature, expiry, or document.
8. Build the evidence pack for damaged or short deliveries. The
   source process includes return to supplier stock for damaged
   items (`YmG9MxCfdmM` 47:13–47:21).
9. Hand the pack to the accountable human. The human decides
   accept, hold in quarantine, or reject.

## Outputs

- One reconciliation sheet per delivery.
- Discrepancy log with type, evidence, and owner per line.
- Quarantine list with lot, reason, and decision pending.
- Posted receipt note only after human approval.

## Guardrails

- Never post a receipt to system stock on a mismatch. A human
  approves every accept and hold decision.
- Never accept expired stock by agent authority. Escalate expiry
  risk to the accountable human at once.
- Do not merge the technical and logistic checks in one signature.
  The source process keeps them distinct (`coceRUnQW8w` 0:47).
- Physical inspection stays human work. This skill records and
  reconciles. It does not inspect goods by itself.

## Sources

| Video | Timestamp | Paraphrased insight |
|---|---|---|
| `coceRUnQW8w` | 0:47 | Technical reception differs from logistic reception. |
| `coceRUnQW8w` | 1:48 | Quality controls belong to technical reception. |
| `coceRUnQW8w` | 8:45 | Each reception and dispatch needs its record. |
| `coceRUnQW8w` | 11:23 | Reception records organize by lot number. |
| `YmG9MxCfdmM` | 47:13 | Damaged-item returns go back toward supplier stock. |

## Cross-references

- `warehouse-operate-storage` for put-away after acceptance.
- `inventory-count-cycle` for later stock accuracy control.
- `logistics-supply-chain` for import documents background.
