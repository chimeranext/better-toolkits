# Skill `review-and-raise-prices-annually` — protocol SSOT

Run the yearly pricing operating rhythm: the annual pricing audit (Bible
§5.1: 4–8 hours per major line), raising prices with notice/transition
discipline (§5.2), discount discipline (§5.3), contract pricing terms (§5.4),
and negotiation basics (§5.5). Grounding: Pricing Bible (1one.shop) Part 5 —
vendor-published guide and taxonomy scaffold, not authority; its
churn/lift figures and standard provisions are its claims, attributed
below or dropped, with worked examples as illustrative appendix material
(unverifiable here) and ranges preferred over point numbers.

> Proposal boundary: contract clauses below are a pricing checklist pattern
> from the guide, **not legal advice** — have counsel review actual contracts.

## Purpose

Turn pricing from a one-time launch decision into an annual, scheduled
discipline: audit floors/ceilings/competition, set next year's prices,
communicate raises routinely, stop leaking realized price through discounts,
scope creep, and late payment.

## When / when not

**Use when**

- A product/service line exists with paying customers and ≥1 price period of
  history (costs, competitors, or WTP have moved since launch).
- Discounts, late payments, or scope changes are eroding realized price.
- A raise has been postponed until it became a shock (the exact failure mode
  §5.2 is built to prevent).

**Do not use when**

- No price has been set yet — set one first with the core-decision skills;
  this rhythm maintains and raises prices, it does not invent the first.
- The "raise" is really a repositioning (new segment, new bundle): run the
  core-decision diagnosis + upstream model choice first, then execute the raise
  mechanics here (proposal routing).

## Workflow

1. **Run the five-step annual audit (Bible §5.1).** (1) Audit cost structure
   for increases since last review; (2) recalculate the cost-plus floor per
   major line; (3) research the competitive range (3–5 competitors); (4)
   identify the value-based ceiling; (5) set next year's price on the
   cost–value–competition triangle + chosen positioning. Bible time claim:
   4–8 hours per major product/service line (its step table budgets 1–2h per
   step) — adopt as a **proposal** scheduling pattern (its example cadence:
   review Nov/Dec, implement January, written notice 60 days ahead).
2. **Emit the price-change schedule (proposal artifact).** Per line: current
   price, updated floor, competitive range, value ceiling, new price. No
   schedule, no raise — the audit output *is* the decision record.
3. **Raise routinely, communicate briefly (Bible §5.2 pattern).** Notice:
   written, 60 days standard / 90 days for high-value or long-term contracts
   (guide claims); content: new price + effective date, one-line routine-
   adjustment framing, invitation for questions; explicitly *not* exhaustive
   cost justification or apology (guide's over-explanation warning). Bible
   claims to attribute, not assume: annual increases around 8% (greater of
   inflation or 8% in its phrasing) lose under 5% of customers, while waiting
   three years and raising ~25% loses 30–50% (guide claims — verify with
   `measure-subscription-pricing-health` on your cohorts). Proposal template
   (adapted from the Bible's script pattern): "Effective [date], [service]
   increases from $X to $Y. This is a routine annual adjustment. Happy to
   discuss questions. Thank you for your continued partnership."
4. **Discount discipline: five legitimate categories only (Bible §5.3).**
   Guide-claimed legitimate discounts: volume (10–20% for defined quantity),
   retainer (10–15% ongoing monthly), non-profit (15–25% registered 501(c)(3)
   in its US framing), slow-period (10–20% documented slow periods), early
   payment (2–5% within 7 vs 30 days). Outside these: default to a value-add
   at full price (Bible example: $600 discount request on $4,000 answered
   with a $400-value deliverable at ~$200 marginal cost — guide example).
   Proposal: log every granted discount against one of the five categories;
   an uncategorised discount is reported as realized-price leakage.
5. **Protect realized price in the contract (Bible §5.4 checklist,
   proposal).** Explicit scope incl. exclusions; payment schedule (guide's
   pattern 50% deposit / 25% midpoint / 25% delivery); written change orders
   priced *before* work begins; late terms (guide standard: 1.5%/month
   interest after 30 days); cancellation/deposit terms (guide: deposit
   non-refundable, kill fee 25–50% of remaining as its pattern); IP transfer
   on final payment; revision rounds capped. The guide claims scope creep
   erodes realized price 15–30% absent these terms (its claim) — proposal:
   treat change-order discipline as the highest-leverage clause after the
   deposit. Get legal review; thresholds/interest enforceability varies.
6. **Negotiate on the value ladder (Bible §5.5).** First response is never an
   immediate discount (guide: it signals inflation and trains discount-seeking).
   Sequence: (1) clarify — which concern: value not perceived, genuine budget
   constraint, or price-discipline test (guide's three types); (2) value-add
   at quoted price; (3) smaller-scope alternative at lower price; (4) hold
   firmly. Proposal: script the ladder in the quote template so reps do not
   improvise discounts under pressure.
7. **Close the loop next period.** Re-run step 1 inputs with realized churn
   (multi-period), discount leakage, and late-payment data measured by
   `measure-subscription-pricing-health` (proposal). A raise whose churn was
   never measured is an anecdote, not a result.

## Evidence table

| Source | Claim (as scraped) | Limit |
|---|---|---|
| Pricing Bible §5.1 | Five-step annual review; 4–8h per major line (1–2h/step table); Nov/Dec review → January implementation pattern; 60-day written notice in its schedule description; 15–25% five-year operating-margin outperformance claim for audit+raise cadence businesses. | Vendor-published guide. Cadence/outperformance are its claims; adopt timing as proposal, verify effects on your own cohorts. |
| Pricing Bible §5.2 | Notice 60d standard / 90d high-value (guide claim); ~8% annual raise loses <5% vs delayed ~25% loses 30–50% (guide claims); brief-notice-over-justification communication pattern; worked example 13 (copywriter $0.30→$0.40/word, 11/12 clients accept, guide example). | Churn figures are the guide's assertions across unnamed data; worked example is hypothetical. Measure your own churn (step 7). |
| Pricing Bible §5.3 | Five legitimate discount categories with % bands (volume 10–20, retainer 10–15, non-profit 15–25, slow-period 10–20, early-payment 2–5 as guide claims); value-add-over-discount pattern and $4,000/$600/$400 example. | Guide framework; % bands are its claims. Non-profit example is US 501(c)(3)-framed — adapt jurisdiction (proposal). |
| Pricing Bible §5.4 | Contract term standards table: scope, 50/25/25 payment pattern, written change orders priced before work, 1.5%/month late interest after 30 days, deposit/kill-fee 25–50% pattern, IP on final payment, revision caps; 15–30% realized-price erosion claim without terms. | Pattern checklist from a guide, not legal drafting. Enforceability varies by jurisdiction/contract type — counsel review required (proposal). |
| Pricing Bible §5.5 | Negotiation value ladder (clarify → value-add → smaller scope → hold); three price-concern types; immediate-discount failure mode. | Guide framework; effectiveness claims are its assertions. |
| `webprop-pricing` scrape (overlap) | Price-lock pattern in the wild: founding-member annual price kept on every annual renewal while annual — a contractual retention mechanic beside the raise rhythm. | Single vendor launch page; pattern example only. |

## Worked pattern / counterexample (from the scrapes)

**Worked pattern (Bible example 13, attributed — illustrative appendix,
unverifiable here).** Copywriter at $0.30/word
for two years, cost $0.18, competitive range $0.25–$0.65: raises to
$0.40/word on 60-day notice with a three-sentence routine-adjustment message;
in the guide's telling 11 of 12 clients accept silently, 1 discusses and
accepts, 0 leave, margin 40%→55%. All figures are the Bible's worked example
— use the *shape* (audit inputs → brief notice → measure), never the numbers
as your forecast (proposal).

**Counterexample (the delayed shock).** §5.2's named failure: fear postpones
the raise for years, the required cumulative increase becomes large, and the
churn the owner feared arrives all at once (guide claims <5% loss annual vs
30–50% after a 3-year/25% delay). Proposal reading: schedule small routine
raises by calendar (step 1), not by courage.

## Anti-patterns

- **Multi-year price freeze**, then a shock raise with a long apologetic
  justification letter.
- **Audit theatre**: schedule produced, never implemented or communicated.
- **Default discounting**: price cut as the opening negotiation move, outside
  the five legitimate categories.
- **Verbal scope growth**: changes done without written, pre-priced change
  orders — realized price absorbed invisibly.
- **Raise without measurement**: no churn/NRR cohort watched afterward.
- **Contract copy-paste as legal advice**: guide provisions pasted into real
  contracts without jurisdiction review.

## Cross-references

- `measure-subscription-pricing-health` — sibling (operations): supplies churn/NRR/LTV:CAC
  measurement before and after the raise (steps 3, 7).
- `anchor-pricing-on-cost-value-competition` — sibling (core decision): audit
  steps 2–4 refresh its floor/ceiling/competition inputs annually.
- `apply-pricing-psychology-ethically` — sibling (operations): honest framing for raise
  communication; no pressure mechanics on captive renewals.
- `price-across-borders-and-currencies` — sibling (operations): raises into other
  jurisdictions must re-check FX/VAT mechanics (step 3 notices × skill 10).
- Upstream (extends, does not replace): `pricing-strategist` range rule —
  the annual schedule emits ranges/inputs; final price remains the human's.
  Scripts documented-pending there — do not reimplement or claim them.
