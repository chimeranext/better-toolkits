# freight-calculate-costs — protocol

Tags: [TRN·FRT]

## Purpose

Build a freight cost structure from fixed and variable costs. The
skill prices a route per kilometre or per hour. It keeps the cost
base explicit so a human can quote with open assumptions.

## Use when

- A user asks how to calculate a freight rate per kilometre.
- A user asks for fixed versus variable transport costs.
- A user asks what a route costs per hour of vehicle time.
- A user asks how fuel and maintenance enter a freight price.

## Inputs

Ask for the data below. Do not invent missing values.

- Period in scope: day, month, or route.
- Fixed costs: vehicle quota or depreciation, insurance, driver base.
- Variable costs: fuel, maintenance per kilometre, tyres, tolls.
- Labour cost per hour or per month, per the user's contract.
- Route kilometres, empty kilometres, and hours, if known.
- Fuel price with its date. Prices age fast. Date every input.

## Method

1. Classify each cost by behaviour, not by account name. The
   source builds the structure on fixed versus variable behaviour
   (`_1imp-92Zbk` 0:53).
2. Park borderline items as semi-fixed with a stated rule. The
   source names semi-fixed costs at the open (`_1imp-92Zbk` 0:38,
   1:06).
3. Put fuel first among variables. Fuel is the classic variable:
   a stopped unit burns none (`_1imp-92Zbk` 4:43, 5:14).
4. Add maintenance per kilometre next. Maintenance driven by
   distance belongs to variables (`_1imp-92Zbk` 4:47, 4:54).
5. Sum fixed costs for the period. Identify the classic fixed
   disbursement before any rate math (`_1imp-92Zbk` 14:44, §11).
6. Compute the rate on one declared base. Use per-kilometre or
   per-hour. The source computes fixed cost per hour (`_1imp-92Zbk`
   19:03) and cost per kilometre (`_1imp-92Zbk` 25:53).
7. Price the route. Multiply the variable rate by route kilometres
   and add the fixed share for the time used.
8. Judge the freight inside total logistics cost. Transport and
   storage costs compose the total (`fotRYY5cPvM` 20:19, §11).

Working formulas for steps 6–7. Declare the base every time:

- Rate per km = (fixed period cost / period km) + variable per km.
- Rate per hour = (fixed period cost / period hours) + variable per hour.
- Route freight = rate × route km, or rate × route hours.

## Outputs

- Cost structure table: item, behaviour class, amount, basis.
- Rate per kilometre and per hour, each with its assumptions.
- Route freight estimate with empty-km treatment stated.
- Sensitivity note: fuel price change effect on the rate.

## Guardrails

- Never quote a client rate by agent authority. A human approves
  every external price with the assumptions in view.
- Never hide empty kilometres. State whether they enter the rate.
- Date every fuel and maintenance input. Undated inputs misprice.
- Do not optimise freight alone. Check the storage side effect
  before you cut a transport cost (`fotRYY5cPvM` 20:19, §11).

## Sources

| Video | Timestamp | Paraphrased insight |
|---|---|---|
| `_1imp-92Zbk` | 0:53 | Classify costs by fixed or variable behaviour. |
| `_1imp-92Zbk` | 4:43 | Fuel is the classic variable cost. |
| `_1imp-92Zbk` | 14:44 | Find the classic fixed disbursement first. |
| `_1imp-92Zbk` | 19:03 | Fixed cost can express per hour. |
| `_1imp-92Zbk` | 25:53 | Variable cost can express per kilometre. |
| `fotRYY5cPvM` | 20:19 | Total logistics cost joins transport and storage. |

## Cross-references

- `transport-plan-routes` for route kilometres and hours.
- `fleet-monitor-kpis` for maintenance cost per kilometre data.
- `costing-process-orders` (not yet in repo. Fase 2 SSOT in
  manufacturing) for order-level cost allocation.
