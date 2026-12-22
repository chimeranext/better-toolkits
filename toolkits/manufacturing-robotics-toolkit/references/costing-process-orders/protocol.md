# costing-process-orders — protocol

## Purpose

Compute product cost in the two classic systems, and choose the right
one:

- **Job-order costing** — discrete, identifiable orders. Each order gets
  its own cost sheet: direct material + direct labor + applied
  manufacturing overhead.
- **Process costing** — continuous flow through departments. Cost
  accumulates per department per period and spreads over equivalent
  units.

Source insights, in own words: the job-costing lesson frames orders and
processes as the two classic systems and builds the order cost as the
sum of direct material, direct labor, and assigned overhead, with the
assignment base as the technical problem (`GN7HsLEBn5U` 07:22–07:35,
11:45–11:48, 25:30–26:28). The process-costing lesson uses equivalent
units to bridge physical units and cost, treats conversion cost (direct
labor + overhead) as one block, and closes by valuing ending
work-in-process and the gross margin (`oa2ks623BHE` 08:05–08:51,
15:46–16:05, 23:53–24:43). The multi-department case keeps a cost card
per department and order, then uses the cards to locate the department
that leaks margin (`yKw1xEHRipE` 00:06–01:07, 02:24–02:33, 04:42–05:03).

SSOT: this toolkit owns job and process costing. The logistics toolkit
(`[LOG]`) references this protocol. It does not duplicate it.

## Inputs

Job branch: per order — direct material requisitions, direct labor
hours and rate, units produced. Plant-wide — total manufacturing
overhead for the period and the allocation base quantity (e.g. direct
labor hours).

Process branch: per department and period — units started, completed
and transferred, ending work-in-process with percent completion for
materials and for conversion, direct material cost, direct labor cost,
overhead cost.

## Outputs

- Job: cost sheet per order (three elements, total, unit cost).
- Process: equivalent units per cost category, cost per equivalent
  unit, transferred-out cost, ending work-in-process cost.
- Diagnostic (multi-department): overhead by department per unit, with
  the outlier department named.

## Method — job branch

1. Accumulate direct material per order from requisitions.
2. Accumulate direct labor per order: hours × rate.
3. Compute the overhead application rate:
   `rate = total overhead ÷ total allocation base` (direct labor hours
   in the worked case — the base the source lesson uses,
   `GN7HsLEBn5U` 07:26–07:31). Choose the base with a cause-and-effect
   link to overhead; state it.
4. Apply overhead to each order: `rate × order base quantity`.
5. Order cost = material + labor + applied overhead. Unit cost = order
   cost ÷ good units. Cross-foot: the sum of order costs must equal the
   sum of the three elements charged in the period.
6. Close with the order cost statement per order
   (`GN7HsLEBn5U` 26:19–26:28). Unapplied overhead stays visible; it is
   not spread silently.

## Method — process branch

1. Reconcile physical units: started = completed/transferred + ending
   work-in-process (+ any loss, explained).
2. Equivalent units per category:
   - Materials: `completed + ending WIP × % complete (materials)`.
   - Conversion (labor + overhead as one block,
     `oa2ks623BHE` 04:56 and 16:08): `completed + ending WIP × %
     complete (conversion)`.
3. Cost per equivalent unit per category:
   `period category cost ÷ equivalent units`.
4. Transferred cost = completed units × (material unit cost +
   conversion unit cost).
5. Ending WIP cost = ending equivalent units × unit costs, per
   category.
6. Cross-foot: transferred + ending WIP = total period cost. Then
   margin: `(price − unit cost) ÷ price` (`oa2ks623BHE` 23:53–24:43;
   the lesson's own case works at a 20% gross margin).

## Formulas

- Job overhead rate: `total overhead ÷ total allocation base`
- Job order cost: `direct material + direct labor + applied overhead`
- Equivalent units (materials): `completed + ending WIP × % complete`
- Equivalent units (conversion): `completed + ending WIP × % complete`
- Cost per equivalent unit: `period category cost ÷ equivalent units`
- Gross margin: `(price − unit cost) ÷ price`

## Worked case A — job orders (verified)

Overhead for the month: 8,000. Base: direct labor hours (DLH), total
200 h → rate = 8,000 ÷ 200 = 40/h.

| Order | Direct material | DLH × 25/h | Overhead (DLH × 40) | Order cost | Units | Unit cost |
|---|---:|---:|---:|---:|---:|---:|
| O-1 | 4,200 | 120 h → 3,000 | 4,800 | 12,000 | 400 | 30.00 |
| O-2 | 3,000 | 80 h → 2,000 | 3,200 | 8,200 | 200 | 41.00 |

Check: order costs sum to 20,200 = material 7,200 + labor 5,000 +
overhead 8,000. ✓

## Worked case B — process (verified)

One department, one period. Started 1,000 units; completed and
transferred 800; ending WIP 200 (materials 100% complete, conversion
60% complete). Costs: materials 9,000; conversion 9,200 (direct labor
5,000 + overhead 4,200).

- Equivalent units, materials: 800 + 200 = 1,000 → unit cost 9.00.
- Equivalent units, conversion: 800 + 200 × 0.60 = 920 → unit cost
  9,200 ÷ 920 = 10.00.
- Total unit cost: 19.00.
- Transferred: 800 × 19.00 = 15,200.
- Ending WIP: materials 200 × 9.00 + conversion 120 × 10.00 = 3,000.
- Cross-foot: 15,200 + 3,000 = 18,200 = 9,000 + 9,200. ✓
- At price 24.00: gross margin = (24 − 19) ÷ 24 = 20.8%.

## Worked case C — multi-department diagnostic (verified shape)

A plant runs mezcla → filtrado → envasado (mixing → filtering →
packing), with a cost card per department per order (structure:
`yKw1xEHRipE` 00:06–01:07; quantities come from the department cost
cards, 02:33). After costing, compare applied overhead per unit by
department:

| Department | Overhead per unit (illustrative) | Share |
|---|---:|---:|
| Mixing | 2.10 | 24% |
| Filtering | 1.85 | 22% |
| Packing | 4.60 | 54% |

The diagnostic step (`yKw1xEHRipE` 04:42–05:03): packing overhead is
more than double the other departments. Review, in order: (1) actual
consumption vs budget per rubro; (2) the overhead application rate for
packing (hours of machine or labor on a wrong base inflates it);
(3) whether packing should be outsourced — only if it is not core and
the third-party cost beats the corrected internal cost. Fix the rate
before blaming the department. Numbers in this table are an
illustrative shape for one order, not data from the source video.

## Verification checklist

- Job: sum of order costs = period elements charged (no residual).
- Process: transferred + ending WIP = period cost, per category.
- Equivalent units differ between materials and conversion whenever
  percent completion differs (`oa2ks623BHE` 08:28–08:51).
- Any department whose overhead per unit is ≥ 2× the plant median gets
  the diagnostic above, in writing.

## Anti-patterns

- Choosing job costing for a continuous homogeneous flow (or process
  costing for one-off custom orders).
- One company-wide equivalent-unit figure for both materials and
  conversion.
- Hiding unapplied overhead inside WIP or transferred cost.

## Sources

- `GN7HsLEBn5U` (PL2#10) — two classic systems; overhead assigned on
  direct labor hours: 01:44–01:50, 07:26–07:35; assignment base as the
  hard problem: 09:08–11:48; order cost as the sum of elements:
  25:30–26:28; closing cost statement: 26:19.
- `oa2ks623BHE` (PL2#11) — single-department flow: 00:18–03:32;
  equivalent units: 08:05–08:51; conversion = labor + overhead:
  04:56, 16:08; unit equivalent cost: 15:46–16:05; transferred cost and
  ending WIP: 18:33–22:25; margin close: 23:53–24:43, 29:01–29:17.
- `yKw1xEHRipE` (PL2#31) — department cost cards: 00:06–01:07; order
  card quantities from the cards: 02:24–02:33; excess overhead located
  in packing: 04:42–05:34.
