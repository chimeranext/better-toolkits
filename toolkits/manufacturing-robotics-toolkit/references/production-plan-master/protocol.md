# production-plan-master — protocol

## Purpose

Build a master production schedule (MPS): period quantities of end items
that satisfy forecast and firm orders, hold safety stock, and fit
demonstrated capacity. The MPS is the first-level plan. The aggregate
(family-level) plan sits inside it; detail schedules sit below it.

Source insight, in own words: the planning workshop treats the MPS as the
bridge between forecast, inventory, and capacity, and as the artifact that
also governs labor and resources, not only product quantities
(`quNqb4NzBIw` 80:16–82:54). The same workshop sizes capacity by output at
the exit of the process, not by a nominal figure at entry
(`quNqb4NzBIw` 75:56–76:17), and reduces usable capacity for defects,
absence, and rotation (`quNqb4NzBIw` 87:08–87:30).

SSOT: this toolkit owns MPS. The logistics toolkit (`[LOG]`) references
this protocol. It does not duplicate it.

## Inputs

- Forecast per period (from `demand-forecast-plan`), or firm orders.
- On-hand inventory at horizon start, and safety stock policy.
- Lot rule per item (lot-for-lot, fixed order quantity, or multiple).
- Scheduled receipts already in production.
- Demonstrated capacity per period at the bottleneck (see Method, step 2).
- Firm customer orders already promised, for ATP.

## Outputs

- MPS quantity per period.
- Projected available balance (PAB) per period.
- Available-to-promise (ATP) per period.
- Capacity verdict per period: feasible, tight (over 90% loaded), or
  infeasible, with the overload amount.

## Method

1. **Set the horizon and buckets.** Use weekly buckets for a 4–12 week
   MPS. Freeze the near buckets (no change without a formal decision).
2. **Measure demonstrated capacity.** Start from nominal capacity, then
   apply availability (planned stops), performance (speed loss), and
   yield (defects): `effective = nominal × availability × performance ×
   yield`. Cross-check with end-of-line output per shift. If the two
   disagree, use the lower, demonstrated figure.
3. **Load demand.** For each period, take the larger of forecast and firm
   orders as the requirement. (Conservative variant: forecast + firm
   orders − ATP already promised. State the variant you use.)
4. **Net against inventory.** Walk periods in order:
   `PAB[t] = PAB[t−1] + MPS[t] + scheduled receipts[t] − requirement[t]`,
   with `PAB[0] = on-hand`. If PAB would fall below safety stock, set
   `MPS[t]` to the smallest quantity that respects the lot rule and
   restores PAB to at least safety stock. Otherwise `MPS[t] = 0`.
5. **Check capacity.** Compare `MPS[t]` with effective capacity. Over
   90% load is tight: flag it. Over 100% is infeasible: move quantity to
   an earlier period with spare capacity (pre-build, cost of holding),
   pull demand, or add capacity (overtime, extra shift). Never leave an
   infeasible MPS unflagged.
6. **Compute ATP.** `ATP[first period] = on-hand + MPS[first] − safety
   stock − firm orders[first]`; for later periods,
   `ATP[t] = MPS[t] − firm orders[t]` until the next MPS quantity. ATP is
   what sales may still promise.
7. **Publish and freeze.** Release the MPS to MRP
   (`production-plan-materials`) and to capacity planning (labor,
   shifts). Record every change with a reason.

## Formulas

- Effective capacity: `C_eff = C_nom × A × P × Y`
- Projected available balance:
  `PAB[t] = PAB[t−1] + MPS[t] + SR[t] − Req[t]`
- MPS lot sizing: smallest lot-multiple quantity with
  `PAB[t] ≥ safety stock`.
- Load: `load[t] = MPS[t] / C_eff[t]`
- ATP (first period): `ATP = on-hand + MPS − safety stock − firm orders`

## Worked case (verified)

Item A, weekly buckets. Forecast: W1 100, W2 120, W3 110, W4 90.
On-hand 80, safety stock 30, scheduled receipts 0, lot multiple 10.
Nominal capacity 150/week; availability 0.92, performance 0.95, yield
0.99, so `C_eff = 150 × 0.92 × 0.95 × 0.99 = 129.8` units/week.

| Week | Req | MPS | PAB (end) | Load vs 129.8 |
|---|---:|---:|---:|---:|
| 1 | 100 | 50 | 80+50−100 = 30 | 38.5% |
| 2 | 120 | 120 | 30+120−120 = 30 | 92.5% (tight) |
| 3 | 110 | 110 | 30+110−110 = 30 | 84.8% |
| 4 | 90 | 90 | 30+90−90 = 30 | 69.3% |

Check: MPS total 370; total requirement 420 = on-hand 80 + MPS 370 −
ending PAB 30. W2 is tight (92.5%): the planner watches W2 for overtime
or a pre-build in W1.

ATP for W1, with firm orders of 45: `80 + 50 − 30 − 45 = 55` units still
promisable.

## Verification checklist

- PAB never hides a negative balance: every dip below safety stock
  triggers an MPS quantity in the same period.
- Every period load is stated; any load over 100% has a written remedy.
- Capacity is the demonstrated figure; nominal capacity alone is an
  anti-pattern (a plan sized to a nominal 2,000 that exits 1,500 fails
  in week 1: `quNqb4NzBIw` 76:03–76:17).
- ATP is recomputed after every MPS change.

## Anti-patterns

- Sizing the plan to nominal capacity with no availability, performance,
  or yield factor.
- A frozen plan with no change log.
- Forecast and firm orders counted twice (see Method, step 3).

## Sources

- `quNqb4NzBIw` (macro-plan V2; PL1#14 mapping) — MPS role and aggregate
  plan inside the MPS: 79:49–80:41; MPS governs labor: 82:36–82:54;
  demonstrated capacity: 75:56–76:17; capacity discounts for defects,
  absence, rotation: 87:08–87:30; keep inventory versus leave demand
  unsatisfied, each with a cost: 69:31–70:29.
- Standard MPS/PAB/ATP logic: this protocol's formulas (method, not a
  transcript claim). PL1#14 has no local transcript file; see evidence.
