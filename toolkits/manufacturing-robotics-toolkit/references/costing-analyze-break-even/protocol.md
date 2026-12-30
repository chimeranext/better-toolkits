# costing-analyze-break-even — protocol

## Purpose

Find the volume where profit is zero, and the volume for a target
profit. Break-even needs three classified inputs: fixed cost per
period, variable cost per unit, and price per unit. Classification by
behavior (fixed vs variable) matters more than classification by
accounting rubro.

Source map and gap note: the macro-plan maps break-even to PL2#6/#20/
#21/#33 (`MACRO-PLAN...md` §5 Fase 2D, line 418; Ingeniería de Costos
playlist, line 798). **No transcript file for those items exists in the
local set** (`/tmp/opencode/yt/subs/`), so this protocol makes **no
timestamp claim**. It states the standard fixed/variable method. The
unit-cost input comes from `costing-process-orders`; the margin shape
(price vs unit cost) follows the process-costing close in
`oa2ks623BHE` 23:53–24:43 (cited there, not here).

SSOT: this toolkit owns break-even analysis. The logistics toolkit
(`[LOG]`) references this protocol. It does not duplicate it.

## Inputs

- Fixed cost per period (rent, supervision, depreciation, fixed
  overhead) — costs that do not change with volume in the relevant
  range.
- Variable cost per unit (direct material, direct labor per unit,
  variable overhead, freight per unit if applicable).
- Price per unit (net of taxes/discounts).
- Expected volume and, optionally, target profit per period.
- Multi-product only: the sales mix (units share per product).

## Outputs

- Contribution margin per unit, break-even units, break-even revenue.
- Profit at expected volume and margin of safety.
- Units required for the target profit.
- Multi-product: weighted contribution margin and break-even by
  product at the stated mix.

## Method

1. **Classify by behavior.** Split period costs into fixed and
   variable. Semi-variable costs: split them (high-low method or
   account analysis); state the split. Costs that step up at a volume
   threshold (a second shift, a larger warehouse) break the single
   break-even point — note the relevant range.
2. **Contribution margin:** `CM = price − variable cost per unit`.
   CM must be positive; if not, no volume breaks even — reprice or cut
   variable cost first.
3. **Break-even units:** `BE = fixed cost ÷ CM`. Break-even revenue =
   `BE × price` (equivalently `fixed ÷ CM-ratio`, where
   `CM-ratio = CM ÷ price`).
4. **Profit at volume Q:** `profit = Q × CM − fixed cost`.
5. **Margin of safety:** expected units − BE units (and as % of
   expected). It answers: how far can sales fall before losses start?
6. **Target profit T:** `Q = (fixed + T) ÷ CM`.
7. **Multi-product.** Weighted CM = Σ (mix share × CM_i). Break-even
   total units = fixed ÷ weighted CM. Split by mix. Warn: the result
   holds only while the mix holds; a mix shift moves break-even even
   at the same total units.

## Formulas

- `CM = P − v`
- `BE_units = F / CM`; `BE_revenue = F / (CM / P)`
- `profit(Q) = Q × CM − F`
- `Q_target = (F + T) / CM`
- `CM_w = Σ share_i × CM_i`

## Worked case (verified)

Monthly figures. Fixed cost F = 48,000. Price P = 40.00/unit. Variable
cost v = 25.00/unit (direct material 10 + direct labor 9 + variable
overhead 6). CM = 15.00.

- Break-even: 48,000 ÷ 15 = **3,200 units/month**; revenue =
  3,200 × 40 = **128,000** (check: 48,000 ÷ (15÷40) = 128,000 ✓).
- Expected volume 4,000: profit = 4,000 × 15 − 48,000 = **12,000**.
  Margin of safety = 800 units = 20% of expected volume.
- Target profit 18,000: Q = (48,000 + 18,000) ÷ 15 = **4,400 units**.

Multi-product variant: products P (CM 12) and Q (CM 20), mix 2:1 by
units. Weighted CM = (2×12 + 20) ÷ 3 = 14.67. Break-even total =
48,000 ÷ 14.67 = **3,273 units** → P 2,182 units, Q 1,091 units.
Check: 2,182 × 12 + 1,091 × 20 = 26,184 + 21,820 = 48,004 ≈ 48,000
(rounding to whole units; 2,181.8 × 12 + 1,090.9 × 20 = 48,000 exact).

## Verification checklist

- At BE units, profit computes to 0 with the same inputs.
- Fixed/variable split is stated; semi-variable treatment is named.
- Volume stays inside the relevant range (no step cost crossed
  unnoticed).
- Multi-product result states the mix assumption next to the number.

## Anti-patterns

- Break-even from fully absorbed unit cost (fixed cost already inside
  the unit figure gets counted twice).
- One BE point across a step-cost jump.
- Reporting BE units with no price, no mix, and no period.

## Sources

- Macro-plan §5 Fase 2D (line 418) and §8 playlist list (line 798):
  break-even mapped to PL2#6/#20/#21/#33 of the Ingeniería de Costos
  playlist. No local transcript; no timestamp is claimed in this
  protocol (see gap note above and the evidence file).
- Unit cost and margin inputs: `costing-process-orders` protocol in
  this toolkit (which cites `oa2ks623BHE` 23:53–24:43).
- Standard CVP (cost-volume-profit) formulas: this protocol's method.
