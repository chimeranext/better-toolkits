# funnel-model-economics — protocol

Version 1.0. Date: 2026-12-22.

## Purpose

Turn a funnel map into numbers: revenue, gross profit, break-even, and payback
per scenario, compared side by side. The model shows whether the funnel is
worth spending on before any ad runs.

## Use when

- Before spending: "will this funnel be profitable?"
- To compare two versions of a funnel (price, upsell, traffic source).
- To find the conversion a step must beat to break even.

## Inputs

From `funnel-map-journey` (or asked directly):

| Input | Symbol | Notes |
|---|---|---|
| Traffic (visitors per period) | `T` | one period, state it |
| Step conversion rates | `c1..cn` | fractions, from the map |
| Average order value | `AOV` | front-end |
| Upsell take rate and price | `u`, `P_u` | optional |
| Gross margin | `m` | fraction of revenue |
| Ad spend or CPC | `S` | per period |
| Fixed costs | `F` | tooling, email, people |

## Formulas

```text
leads      = T × c_optin
buyers     = leads × c_offer × c_checkout
revenue    = buyers × AOV + buyers × u × P_u
gross      = revenue × m
profit     = gross − S − F
ROAS       = revenue / S
CAC        = S / buyers
LTV        = AOV × m × repurchase_turns (+ u × P_u × m)
payback    = CAC / (AOV × m)
break-even buyers  = (S + F) / (AOV × m)
break-even CVR     = buyers_needed / T (cumulative, all steps)
max CPA            = LTV          # any CAC above it destroys value
```

Every symbol carries a value and a source. A scenario is a named set of values.

## Method

1. Restate the funnel as the chain of steps with their rates. Drop steps that do
   not affect money and say why.
2. Fill the base scenario with the map's numbers (label observed or assumed).
3. Compute the base: leads, buyers, revenue, gross, profit, ROAS, CAC, LTV,
   payback, break-even.
4. Build 2–4 alternative scenarios. Change one thing per scenario (price, upsell
   rate, one step's CVR, traffic cost). Keep the rest fixed.
5. Compare side by side: one row per scenario, one column per metric.
6. Sensitivity: for the weakest step, solve the CVR that breaks even. Report it.
7. State what the model does not include (refunds, churn, taxes, seasonality).

## Output template

```markdown
# Funnel economics: <funnel name>

- Period: <month> · Currency: <USD> · Author: <human or agent>

## Inputs
| Input | Value | Source |

## Scenarios compared
| Scenario | Traffic | Opt-in | Offer | AOV | Upsell | Spend | Revenue | Gross | Profit | ROAS | CAC | Payback |

## Break-even
- Break-even buyers: <n>
- Break-even cumulative CVR: <x%>
- Max CPA: <amount>

## Sensitivity
- Step <name>: breaks even at <x%> (base <y%>).

## Not included
<refunds, churn, taxes, seasonality>

## Assumptions
<each one with its source>
```

## Quality rules

- One currency and one period per table. Never sum currencies.
- Show the formula next to any derived number that drives a decision.
- A model is not a measurement. Say "projection", never "result".
- Do not invent benchmarks. An assumed rate is labelled `assumed`.

## Worked example

`T=10,000`, opt-in `20%`, offer `10%`, checkout `50%`, AOV `100`, upsell `30%`
at `50`, margin `80%`, spend `2,000`, fixed `500`.

```text
leads   = 10,000 × 0.20 = 2,000
buyers  = 2,000 × 0.10 × 0.50 = 100
revenue = 100 × 100 + 100 × 0.30 × 50 = 10,000 + 1,500 = 11,500
gross   = 11,500 × 0.80 = 9,200
profit  = 9,200 − 2,000 − 500 = 6,700
ROAS    = 11,500 / 2,000 = 5.75
CAC     = 2,000 / 100 = 20
payback = 20 / (100 × 0.80) = 0.25 turns
break-even buyers = (2,000 + 500) / (100 × 0.80) = 31.25 → 32
```

The funnel breaks even at 32 buyers, so it has a wide margin at the base
scenario. A scenario that halves the offer conversion still breaks even.

## References (read 2026-12-22)

- Venture Harbour, "Top 7 Funnel Mapping Tools…" (simulation features).
- Geru walkthrough video, read with `yt-dlp` subtitles (profitability of a funnel).
