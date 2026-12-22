# costing-allocate-abc — protocol

## Purpose

Assign overhead by activity instead of by one plant-wide base, then
compare the result with the traditional single-base allocation. ABC
answers a question the traditional method cannot: which products,
orders, or purchases really consume the support activities?

Source insights, in own words: the purchasing webinar argues that
internal processes (purchasing itself) deserve costing, and makes time
the driver there — a cost per minute of buyer time, built from monthly
buyer cost over available minutes (22 days × 8 h × 60 = 10,560 minutes),
then unit time per activity and purchase category
(`5QqYOySDqNY` 07:43–08:14, 10:14–10:29, 16:34–16:47, 31:42–35:53,
48:31–48:45). The CPG case contrasts a traditional per-unit allocation
with ABC, where each activity carries its own driver (e.g. material
reception by number of loads), and closes by naming the cross-subsidy
between products (`QBUBWzCsXYQ` 00:08–00:38, 04:59–06:32, 07:44–08:06).

SSOT: this toolkit owns ABC allocation. The logistics toolkit (`[LOG]`)
references this protocol (including for purchasing-cost inputs). It
does not duplicate it.

## Inputs

- Overhead/support cost pools per activity (reception, setup,
  machining, purchasing activities, …).
- One driver per activity, with driver quantity per product/order/
  purchase category.
- Direct costs per product (material + direct labor), unit volumes.
- Traditional base for the comparison (usually units or direct labor
  hours).

## Outputs

- Activity rate per driver unit.
- Overhead assigned per product, total cost, unit cost under ABC.
- Unit cost under the traditional base, and the subsidy statement:
  which product was over-costed, which was under-costed, by how much.

## Method

1. **List activities and pools.** Break overhead into activities that
   products actually trigger (reception of raw material, setups,
   machine runs, quote requests, payment release, …). Keep an activity
   only if its driver can be counted.
2. **Pick one driver per activity.** Cause-and-effect first: loads
   received, number of setups, machine hours, minutes of buyer time.
   In administrative areas such as purchasing, time is the driver
   (`5QqYOySDqNY` 07:43–08:14): a buyer-minute rate, below.
3. **Rate per activity:** `rate = activity pool ÷ total driver
   quantity`.
4. **Assign:** `assigned = rate × driver quantity consumed by the
   product`.
5. **Unit cost:** `(direct cost + Σ assigned overhead) ÷ units`.
6. **Traditional comparison (mandatory).** Re-allocate the same total
   overhead with the single traditional base and compute unit costs.
   Diff per unit = ABC − traditional. Negative diff: the traditional
   method over-costed that product (it subsidized the others).
   Positive diff: it was under-costed (subsidized by the others)
   (`QBUBWzCsXYQ` 07:44–08:06).
7. **Purchasing branch — time rate.** Buyer cost per month ÷ available
   minutes = cost per minute. Available minutes come from the calendar
   (e.g. 22 × 8 × 60 = 10,560). Unit time per purchase category =
   minutes spent on the activity ÷ number of purchases of that
   category (e.g. 360 planning minutes ÷ 84 purchases; 120 quote
   minutes ÷ 12 technical purchases = 10 min/purchase:
   `5QqYOySDqNY` 35:28–39:15). Cost per purchase = rate × unit time.
   Supervision cost is rolled into the buyer rate where the plant does
   so (`5QqYOySDqNY` 15:22–16:47); state the rule you use.

## Formulas

- Activity rate: `activity pool ÷ total driver quantity`
- Assigned overhead: `activity rate × driver quantity consumed`
- ABC unit cost: `(direct cost + Σ assigned overhead) ÷ units`
- Traditional unit cost: `direct unit cost + (total overhead ÷ total
  traditional base)`
- Subsidy per unit: `ABC unit cost − traditional unit cost`
- Purchasing time rate: `buyer monthly cost ÷ available minutes`;
  cost per purchase = `rate × unit time`

## Worked case A — plant ABC vs traditional (verified)

Two products X (2,000 units) and Y (1,000 units). Direct cost: X 60,000,
Y 24,000. Overhead pools and drivers:

| Activity | Pool | Driver | Rate | X consumes | Y consumes |
|---|---:|---|---:|---:|---:|
| Material reception | 30,000 | loads | 500/load | 10 loads | 50 loads |
| Setups | 24,000 | setups | 480/setup | 5 setups | 45 setups |
| Machining | 16,000 | machine-h | 16/h | 900 h | 100 h |

ABC overhead: X = 10×500 + 5×480 + 900×16 = 5,000 + 2,400 + 14,400 =
21,800. Y = 50×500 + 45×480 + 100×16 = 25,000 + 21,600 + 1,600 = 48,200.
Sum = 70,000 = total overhead. ✓

| Product | ABC total | ABC unit | Traditional unit* | Diff/unit |
|---|---:|---:|---:|---:|
| X | 81,800 | 40.90 | 53.33 | −12.43 |
| Y | 72,200 | 72.20 | 47.33 | +24.87 |

\* Traditional: one rate on units, 70,000 ÷ 3,000 = 23.33/unit; X unit =
30.00 + 23.33 = 53.33; Y unit = 24.00 + 23.33 = 47.33.

Subsidy statement: under the traditional base, Y looks cheap (47.33)
because X carries Y's reception and setup load. In truth Y costs 72.20
per unit — 24.87/unit (24,867 per period) was subsidized by X. Pricing
or mix decisions taken on traditional costs would push exactly the
wrong product.

## Worked case B — purchasing time rate (verified)

One buyer role costs 12,000/month (salary + rolled supervision share).
Available minutes: 22 days × 8 h × 60 = 10,560 min/month. Rate =
12,000 ÷ 10,560 = 1.1364/min. Activity "request quotes": 1,200
minutes/month across 60 purchases → unit time 20 min/purchase → cost
per purchase = 20 × 1.1364 = **22.73**. A category that needs 40
minutes per purchase costs 45.45/purchase before any material price —
the kind of difference a per-purchase average hides
(`5QqYOySDqNY` 48:31–48:45 shows the same rate × unit-time shape).

## Verification checklist

- Σ assigned overhead under ABC = total overhead pool (no residual,
  no double count).
- Every activity has a countable driver with a total quantity.
- Traditional comparison uses the same total overhead and the same
  direct costs.
- Subsidy statement names direction and amount per unit.

## Anti-patterns

- One driver for all activities (that is the traditional method with
  extra steps).
- Drivers chosen because data is easy, not because they cause the cost.
- ABC with no traditional comparison: the subsidy story is the point.
- Time rates built on 100% of paid minutes with no allowance stated
  (state the calendar assumption; see worked case B).

## Sources

- `5QqYOySDqNY` (PL2#36) — purchasing as a costable process: 00:28 in
  macro-plan §11; time as the driver in administrative work:
  07:43–08:14; available minutes 22×8×60 = 10,560: 10:14–10:29;
  supervision rolled into buyer cost and cost per minute:
  15:22–16:47; unit time = activity minutes ÷ purchases: 35:28–39:15;
  cost per purchase = rate × unit time: 48:31–48:45.
- `QBUBWzCsXYQ` (PL2#43) — traditional by product/lot: 00:08–00:38;
  reception driver by loads: 04:59–06:32; unit costs and subsidies
  compared: 07:44–08:06.
- Standard two-stage ABC (resources → activities → products): this
  protocol's method.
