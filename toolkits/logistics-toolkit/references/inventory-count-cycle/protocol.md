# inventory-count-cycle — protocol

Tags: [INV·CYC]

## Purpose

Keep stock records accurate with rolling cycle counts. Class A
items get counted most often. Class C items get counted least.
Each variance gets a cause code and an approved correction.

## Use when

- A user asks for a cycle counting plan by ABC class.
- A user asks how often to count each inventory class.
- A user asks why system stock differs from physical stock.
- A user asks for a stock accuracy measure.

## Inputs

Ask for the data below. Do not invent missing values.

- ABC classification from `inventory-classify-abc`, if it exists.
- Stock records with SKU, location, lot, and system quantity.
- Count tolerances per class, or a request to propose them.
- Recent receipt and dispatch records (`coceRUnQW8w` 8:45).

## Method

1. Take the ABC class of each item as the count priority input.
   The ABC source sets per-class policy (`NqIVRKitMYw` 0:39).
2. Set a count calendar per class. Propose the starting cadence
   below and get user approval before use:
   - Class A: monthly.
   - Class B: quarterly.
   - Class C: semi-annual.
   These cadences are a working proposal. No transcript fixes them.
3. Count blind where the tooling allows it. The counter records
   the physical quantity first. The system quantity stays hidden
   until the count is done. This step is method design, not a
   transcript claim.
4. Compare physical against system per SKU and location. Mark each
   line exact, over, or short.
5. Recount every discrepant class A line the same day. A human
   performs the recount.
6. Assign one cause code per variance. Use this closed list:
   receipt not posted, dispatch not posted, wrong location, unit
   error, damage or expiry, unknown.
7. Post corrections only with accountable human approval. Records
   of each receipt and dispatch are the control base
   (`coceRUnQW8w` 8:45).
8. Feed repeat causes back into the receipt process. Hand chronic
   receipt errors to `warehouse-reconcile-receipts`.

Accuracy measure, to compute per count round:

- Accuracy = exact lines / counted lines. Report it per class.

## Outputs

- Count calendar with class, SKU count, and scheduled dates.
- Count sheets with blind quantity and variance per line.
- Variance log with cause code and correction approval.
- Accuracy trend per class across count rounds.

## Guardrails

- Never adjust system stock without human approval. The agent
  prepares counts and logs. A human counts and approves.
- Never present the proposed cadences as a transcript rule. They
  are a starting policy for user approval.
- Stop and escalate on unknown-cause variances in class A. Do not
  force a cause code to close the line.

## Source gap

Macro-plan §5 Fase 1 lists PL1#11, a cycle-counting ABC video.
No subtitle file for PL1#11 exists in `/tmp/opencode/yt/subs/`.
This protocol therefore builds the count method from the closest
verified sources below. It invents no timestamps for PL1#11.

## Sources

| Video | Timestamp | Paraphrased insight |
|---|---|---|
| `NqIVRKitMYw` | 0:39 | Each ABC class carries its own stock policy. |
| `NqIVRKitMYw` | 0:35–0:54 | Review rhythm is a policy choice per class. |
| `coceRUnQW8w` | 8:45 | Receipt and dispatch records control stock truth. |
| `YmG9MxCfdmM` | 6:17 | Inventory history is money held in stock. |

## Cross-references

- `inventory-classify-abc` for the class input.
- `warehouse-reconcile-receipts` for receipt-side corrections.
- `warehouse-operate-storage` for location hygiene.
