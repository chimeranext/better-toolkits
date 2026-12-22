# production-plan-materials — protocol

## Purpose

Turn the MPS into material orders. MRP explodes each end item through its
bill of materials (BOM), nets requirements against stock and scheduled
receipts, offsets by lead time, and releases planned orders (production
orders for made items, purchase orders for bought items).

Source insight, in own words: the planning workshop derives material
needs from the MPS, and calls that derivation the material explosion,
whose output becomes purchase orders (`quNqb4NzBIw` 36:49–39:29).
Demand for components is dependent demand: it comes from the parent plan,
not from a separate forecast (`quNqb4NzBIw` 51:25–51:41).

SSOT: this toolkit owns MRP. The logistics toolkit (`[LOG]`) references
this protocol for explosion and netting. It does not duplicate it.
Warehouse receiving and put-away stay in `[LOG]`.

## Inputs

- MPS per end item and period (from `production-plan-master`).
- Multi-level BOM: quantity per parent, per component.
- Lead time per item (production or purchase), in periods.
- On-hand, safety stock, and scheduled receipts per item.
- Lot-sizing rule per item: lot-for-lot (LFL), fixed order quantity
  (FOQ), or period order quantity.

## Outputs

- Per item and period: gross requirements, net requirements, planned
  order receipts, planned order releases.
- Past-due flag for any release dated before the horizon start.

## Method

1. **Explode level by level.** Start at level 0 (end items, from the
   MPS). For each parent planned order, multiply its quantity by the BOM
   quantity-per to get component gross requirements in the period the
   parent starts (release period, not receipt period).
2. **Time-phase the gross requirements.** A parent receipt in week `t`
   with parent lead time `L` needs components in week `t − L`.
3. **Net.** Per item, walk periods in order. Net requirement:
   `net[t] = max(0, gross[t] + safety stock − on-hand[t] − scheduled
   receipts[t])`, where `on-hand[t]` is the projected balance carried
   from the prior period. Update the projected balance after each
   receipt and consumption.
4. **Lot-size.** Convert net requirements into planned order receipts
   with the item rule: LFL (order exactly the net), FOQ (round up to the
   fixed quantity), or multiple (round up to a multiple).
5. **Offset by lead time.** Planned order release = receipt period −
   item lead time. Release before the horizon start = past due: flag
   it, expedite, or move the parent MPS. Never silently clamp it to
   week 1.
6. **Cascade.** Released orders of a parent become gross requirements
   for its components (step 1), at the release period. Repeat until the
   lowest level.
7. **Release.** Send made items to production orders and bought items
   to purchase orders (`quNqb4NzBIw` 38:47–39:29). Purchasing owns
   supplier selection; this protocol owns quantities and dates.

## Formulas

- Gross requirements (component): `GR = parent planned order quantity ×
  qty-per`
- Net requirements: `net[t] = max(0, GR[t] + SS − Proj[t−1] − SR[t])`
- Projected balance: `Proj[t] = Proj[t−1] + SR[t] + PORcpt[t] − GR[t]`
- Planned order release period: `release = receipt − lead time`

## Worked case (verified)

MPS for item A (from `production-plan-master`, later weeks): A receipt
110 in W6 and 90 in W7. BOM: A uses B ×2 and C ×1. B uses D ×3.
Lead times: A 1, B 2, C 1, D 2 weeks. Lot rules: B = FOQ 100, C = LFL,
D = LFL.

**B.** Gross at A release: W5 = 220, W6 = 180. On-hand 50, scheduled
receipt W5 = 100, safety stock 20.

- W5 net = 220 + 20 − 50 − 100 = 90 → planned receipt 100 (FOQ),
  release W3. Projected end W5 = 50+100+100−220 = 30.
- W6 net = 180 + 20 − 30 = 170 → planned receipt 200 (FOQ),
  release W4. Projected end W6 = 30+200−180 = 50; safety stock (20) is
  met and the FOQ surplus (30 above safety stock) carries forward.

**C.** Gross: W5 = 110, W6 = 90. On-hand 70, safety stock 15, no
scheduled receipts, LFL.

- W5 net = 110 + 15 − 70 = 55 → receipt 55, release W4. Projected 15.
- W6 net = 90 + 15 − 15 = 90 → receipt 90, release W5.

**D.** Gross from B releases: W3 = 100 × 3 = 300, W4 = 200 × 3 = 600.
On-hand 200, safety stock 30, LFL.

- W3 net = 300 + 30 − 200 = 130 → receipt 130, release W1. Projected 30.
- W4 net = 600 + 30 − 30 = 600 → receipt 600, release W2.

| Item | Planned receipts | Planned releases |
|---|---|---|
| B (FOQ 100) | W5 100, W6 200 | W3 100, W4 200 |
| C (LFL) | W5 55, W6 90 | W4 55, W5 90 |
| D (LFL) | W3 130, W4 600 | W1 130, W2 600 |

Check: every projected balance ends at or above its safety stock, and
every release is inside the horizon (no past-due flag in this case).

## Verification checklist

- Explosion uses parent planned order quantities (after lot sizing), not
  raw MPS quantities, for lower levels.
- Component need date = parent release period, never parent receipt.
- Netting includes scheduled receipts and safety stock, in that order.
- Any release before week 1 is flagged past due with an exception note.

## Anti-patterns

- Exploding the forecast instead of the MPS.
- One lot rule for all items (FOQ on an LFL item inflates stock; LFL on
  a setup-heavy item explodes changeovers).
- Clamping a past-due release into week 1 and calling the plan feasible.

## Sources

- `quNqb4NzBIw` (macro-plan V2; PL1#40 mapping) — MRP explosion deriving
  from the MPS and ending in purchase orders: 36:49–39:29; dependent vs
  independent demand: 51:25–51:41; lot size tied to model and capacity:
  96:03–96:09 is a lot-size prompt in the master-plan context.
- Standard MRP netting and lead-time offset logic: this protocol's
  formulas (method, not a transcript claim). PL1#40 has no local
  transcript file; see evidence.
