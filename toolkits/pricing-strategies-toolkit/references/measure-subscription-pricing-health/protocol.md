# Skill `measure-subscription-pricing-health` — protocol SSOT

Measure subscription pricing health as **ranges, never single numbers**:
MRR, ACV, LTV:CAC, NRR, gross-margin bands, annual-vs-monthly tradeoffs, and
churn. Grounding: Paddle/ProfitWell metric definitions (primary, below) for
what each metric means; Pricing Bible (1one.shop) §6.3 + §3.7 for target
bands — the Bible is a taxonomy scaffold, not authority: every Bible
statistic below is written as its claim ("Bible cites ProfitWell…" where the
chain runs that way) or dropped, its worked examples appear only as
attributed illustrative appendix material labeled unverifiable, and ranges
are preferred over point numbers. Bible targets are claims to check against
your own billing cohorts.

> Rule inherited from upstream `pricing-strategist`: emit a range and the
> cohort it came from. A single blended ratio with no segment or period is
> not a health measurement (proposal).

## Purpose

Diagnose whether a subscription price/model is economically healthy —
acquisition payback, retention/expansion, margin — and route the fix to the
right sibling (packaging, upstream model choice, annual raise, outcome meter).

## When / when not

**Use when**

- Recurring revenue exists (SaaS, memberships, retainers) and pricing
  decisions need a health baseline before a raise/repackage.
- Churn, discounting, or annual/monthly mix is moving and nobody knows which
  metric is actually signalling.

**Do not use when**

- Revenue is one-time/project-based with no recurring cohorts — the metric
  definitions below do not apply; use cost-plus/value floor-ceiling work in
  the core-decision siblings instead.
- Billing data cannot be segmented by plan/cohort yet — proposal: fix
  instrumentation first (event/cohort tagging), then measure; do not blend
  everything into one company-wide ratio.

## Workflow

1. **Define each metric from your billing system (proposal: write the
   definition down, reuse it every period).** Primary definitions (Paddle,
   ProfitWell help, "Using your SaaS Metrics"): MRR = the normalized monthly
   revenue from all recurring items in a subscription; MRR churn = the monthly
   erosion of MRR; LTV = the total dollar amount you are likely to receive
   from a customer over the life of their account; CAC = the total cost of
   sales and marketing efforts needed to acquire a customer; secondary
   definitions there: ARPU (average monthly revenue per user), SaaS Bookings
   (total dollar value of new signed contracts), SaaS user churn (customer
   loses access / subscription runs out). Bible §6.3 formulas/targets as guide
   claims alongside those definitions: ACV = annual contract value; LTV =
   ARPU × gross margin × (1/churn rate) (Bible formula); CAC recovered in
   <12 months (guide target); LTV:CAC target ≥3:1 (guide: below 3:1
   unsustainable, above 5:1 may indicate under-investment); NRR = revenue
   retained from existing cohort including expansion/contraction/churn,
   healthy ≥100% (guide claim); gross margin 70–85% for SaaS (guide claim,
   lower for services-heavy subscriptions). Proposal: pin one written
   definition per metric (Paddle wording above or your billing system's) and
   never silently switch definitions between periods.
2. **Report ranges by segment, not one company number.** Bible §3.7 segment
   bands (guide claims): PLG ACV $100–2,000, gross margin 75–85%, NRR
   100–110%; SMB ACV $2,000–15,000, 70–80%, 95–105%; mid-market ACV
   $15,000–75,000, 70–78%, 105–115%; enterprise ACV $75,000–500,000+,
   65–75%, 110–125%; vertical SaaS ACV $5,000–50,000, 70–82%, 105–120%.
   Proposal: place your segment's observed ranges beside the guide's band
   for that segment and flag out-of-band metrics; never import another
   segment's band as your target.
   **Pick one Compass Metric — plus its caution metric (Paddle/ProfitWell).**
   Paddle's ProfitWell help defines a SaaS Compass Metric as the single goal
   the whole team rallies around (its example: optimizing net-new MRR aligns
   product on add-ons/value-metric consumption, marketing on leads, sales on
   ARPU), and warns every metric has an inverse/caution metric — its example:
   MRR growth at all costs can buy churn and lost profitability. Proposal:
   name one Compass Metric for the period and the caution metric that bounds
   it (e.g. net-new MRR bounded by MRR churn / gross margin), and report both.
   **Decompose net-new growth (Paddle/ProfitWell).** Total growth = net
   subscription revenue added in the month = revenue from new customers plus
   existing-customer movement; growth from existing users = upgrades minus
   downgrades and churn (how the business would shrink/grow with no new
   customers). Proposal: always split net-new MRR into new vs existing before
   calling a price change "growth" — expansion and contraction belong in the
   same ledger.
   **Explainer cross-checks (Paddle videos, transcripts via yt-dlp
   auto-captions; content attributed to Paddle).** NRR explainer: NRR =
   (starting MRR + expansion revenue − contraction/churn loss) ÷ starting MRR
   × 100, with >100% signaling growth from existing customers and <100%
   signaling revenue loss from the existing base (its wording); its three
   improvement levers — reduce churn (value/pricing diagnosis, educate/engage),
   limit downgrades (pause or re-tier as churn prevention; wrong initial
   purchase / mistimed upgrade as downgrade causes), improve upsell/cross-sell
   without overselling. Growth-rate explainer: growth rate = (current −
   previous) ÷ previous × 100 (its $2.5M→$5M = 100% example is arithmetic,
   not a benchmark); its chart claim that public-SaaS growth sat at 21%, down
   from 28% the previous year, is **Paddle's dated claim in the video** —
   attribute it as such and re-verify before any use as a market backdrop.
   Proposal: use both videos only as formula/levers explainers beside the
   ProfitWell definitions above; your cohort ranges (step 2 bands) still
   govern every target.
3. **Decompose health into its three leaks (proposal routing).**
   (a) *Acquisition leak*: LTV:CAC <3:1 or CAC payback ≥12 months → price,
   packaging, or channel problem (route to upstream `pricing-strategist`
   via `references/upstream-pricing-strategist.md` /
   `price-features-not-capacity-tiers`). (b) *Retention leak*: NRR <100% or
   rising churn → value/churn problem (route to outcome proof in
   `price-by-outcome-not-seats`, raise discipline in
   `review-and-raise-prices-annually`). (c) *Margin leak*: gross margin
   below segment band → cost-to-serve/feature-cost problem (route to
   `analyze-channel-fee-stacks` for channel/processor layers and to
   per-feature costing in `price-features-not-capacity-tiers`).
4. **Annual-vs-monthly decision on evidence, not habit.** Bible §6.3 claim:
   annual contracts produce 3–5x the LTV of monthly (annual churn at roughly
   one-third the monthly rate, upfront cash improves flow), with standard
   structure monthly + annual at 15–25% discount justified by churn/cash-flow
   rather than cost reduction; the Bible (§3.7) cites ProfitWell as reporting
   the related 3–5x annual-LTV claim — attributed chain: Bible cites
   ProfitWell (now Paddle), not a measurement from this toolkit. Paddle-side
   counterweight (primary): Paddle's ProfitWell help headlines a discounting
   claim — discounting strategies may appear to boost MRR quickly but harm
   the backend of MRR through lower LTV (headline claim attributed to Paddle;
   underlying data not in the scrape — treat as a hypothesis to test on your
   cohorts, see step 5's meter). Proposal: verify on your cohorts — if your
   annual cohort does not churn less or pay more over lifetime, the discount
   is a gift; re-run steps 1–3 split by contract term before changing the
   discount.
5. **Churn tradeoff statement (proposal, required in every report).** State
   explicitly: lowering price trades revenue-per-customer for retention;
   raising trades retention for revenue-per-customer — the Bible §6.3 framing
   of ACV-vs-churn. Every price-change proposal must carry its expected churn
   direction and the metric (step 1) that will confirm/refute it next period;
   measure with `review-and-raise-prices-annually` steps after a raise.
6. **Use tools as mentions, build no calculators.** Primary tool surface is
   Paddle's ProfitWell Metrics (definitions in steps 1–2 above; ingestion via
   supported integrations first — see `price-with-market-data-apis`).
   Bible Part 8 lists additional SaaS metrics tooling (Baremetrics, ChartMogul
   in §8.2 as guide examples; ProfitWell named there too) and §6.5 gives dated
   price claims for optimization tools — proposal: mention/select existing
   tools where data volume justifies them, verify current vendor pricing
   yourself, and do not build calculators in this toolkit (upstream
   `pricing-strategist` scripts are documented-pending; cross-reference only).

## Evidence table

| Source | Claim (as scraped) | Limit |
|---|---|---|
| Pricing Bible §6.3 | Metric definitions and targets as guide claims: MRR growth 5–10%/month table row, LTV = ARPU × gross margin × (1/churn), CAC recovered <12 months, LTV:CAC ≥3:1 (below unsustainable, above 5:1 possible under-investment), NRR ≥100% healthy, SaaS gross margin 70–85%; annual contracts 3–5x monthly LTV claim, annual discount 15–25% standard structure claim. | Vendor-published guide. Targets are its claims for typical SaaS; your segment/cohort data governs (step 2). |
| Pricing Bible §3.7 | Segment bands (ACV / gross margin / NRR by PLG, SMB, mid-market, enterprise, vertical) as guide claims. Statistic chain, attributed: **Bible cites ProfitWell (now Paddle) as reporting** median SaaS priced 30–50% below optimal, annual contracts 3–5x monthly LTV, and a 1% price increase → 12.7% recurring-revenue increase (point figure as cited; this toolkit prefers the 30–50% / 3–5x ranges and does not use 12.7% as a target). Worked example 9 tier margins 79%/92%/96% appear only as attributed illustrative appendix (unverifiable here). | Segment bands are guide claims; ProfitWell figures reach this corpus only through the Bible's citation (now corroborated for definitions by Paddle primary pages below, not for these lift figures). Worked example is a hypothetical SaaS, not a measured company. |
| Paddle/ProfitWell — "Using your SaaS Metrics" (help) | Primary definitions: MRR (normalized monthly revenue from recurring items), MRR churn (monthly erosion of MRR), LTV, CAC, ARPU, SaaS Bookings, user churn; Compass Metric (one team-wide goal, e.g. net-new MRR) with inverse/caution metrics (MRR-at-all-costs caution); headline claim attributed to Paddle that discounting lowers LTV (over 30% in its headline) while appearing to boost MRR quickly. | Vendor help-center definitions. The discounting figure is Paddle's headline claim — underlying data not in the scrape; test on your cohorts (step 4). Definitions only; no target bands claimed here. |
| Paddle/ProfitWell — "Understanding Growth" (help) | Total growth = net subscription revenue added in a month (new + existing); growth from new users = signup revenue; growth from existing users = upgrades minus downgrades/churn. | Help-page definitions. Supports the new-vs-existing decomposition in step 2; no growth-rate benchmarks claimed. |
| Paddle video 1wDktT0R9y8 — NRR explainer (transcript via yt-dlp auto-captions) | NRR formula (starting MRR + expansion − contraction/churn loss, ÷ starting ×100); >100% = growth from existing customers, <100% = revenue loss signal; levers: reduce churn, limit downgrades (pause/re-tier), upsell/cross-sell without overselling. | Explainer content attributed to Paddle; auto-caption transcript (wording artifacts possible — formula paraphrased, verify against step-1 definitions). No benchmark bands claimed. |
| Paddle video ycrgx3BVP08 — growth-rate explainer (transcript via yt-dlp auto-captions) | Growth-rate formula ((current−previous)÷previous×100) with $2.5M→$5M=100% arithmetic example; chart claim attributed to Paddle: public-SaaS growth 21%, down from 28% prior year; Help Scout expansion and Wistia volume-pricing examples as told there. | Explainer content attributed to Paddle. The 21%/28% figures are Paddle's dated video claim — attribute and re-verify; example companies/metrics are its illustrations, not benchmarks for your cohorts. |
| `webprop-pricing` scrape (overlap) | Concrete annual mechanic: annual billing −20% vs monthly across tiers, founder price locked for annual renewals — an annual-discount + price-lock pattern in the wild. | Single vendor's launch pricing page (Costa Rica CRM); pattern example only, not a recommended discount %. |
| Upstream `pricing-strategist` (local skill) | Emits a model and a range, never a single number (human owns final price). | Rule cross-reference; scripts documented-pending. |

## Worked pattern / counterexample (from the scrapes)

**Worked pattern (segmented diagnosis, proposal application of Bible
tables).** A mid-market SaaS cohort shows gross margin 74% (inside the guide's
70–78% mid-market band) but NRR 92% (below its 105–115% band) and LTV:CAC
2.2:1. Routing (step 3): retention leak dominates — expansion/churn, not
margin cosmetics. The illustrative cohort numbers are a proposal template;
bands are the Bible's claims.

**Counterexample (blended-ratio hiding).** Bible §3.7's worked example 9
(illustrative appendix material, unverifiable in this corpus — not a measured
company) shows tier gross margins of 79%/92%/96% coexisting — a blended margin
would hide which tier actually funds the business (and its Starter tier is
described there as an acquisition funnel, 60% upgrading in 12 months, guide
example). Proposal moral: a single company LTV:CAC can look healthy while
one segment churns money-losing — always segment (step 2).

## Anti-patterns

- **Single-number health**: one blended LTV:CAC quoted without segment,
  cohort, or period.
- **One-time fees inside MRR** (contrary to the §6.3 definition as cited).
- **CAC without onboarding/sales cost**, flattering payback.
- **Imported targets**: PLG bands imposed on enterprise, or vice versa.
- **Annual discount by habit**: 15–25% (or any %) granted without cohort
  evidence of lower churn / higher lifetime value (step 4).
- **Raise without a churn meter**: price change shipped with no pre-registered
  metric to judge it by (step 5).
- **Compass without caution**: net-new MRR (or any Compass Metric) optimized
  blind, with no paired MRR-churn/margin guardrail (Paddle caution-metric
  warning, step 2).
- **Discounting for headline MRR**: short-term MRR bought with discounts whose
  LTV cost is never measured (Paddle discounting claim, step 4 — test, don't
  assume either direction).

## Cross-references

- `analyze-channel-fee-stacks` — sibling (market inputs): channel/processor
  layers behind a margin leak (step 3c).
- `price-by-outcome-not-seats` — sibling (core decision): retention leaks often mean
  value is unproven — outcome proof/counting discipline there.
- `review-and-raise-prices-annually` — sibling (operations): executes raises; this skill
  supplies the before/after churn and NRR measurement.
- `price-features-not-capacity-tiers` — sibling (core decision): re-packaging when
  segment margins show a tier carrying dead capacity.
- Upstream (extends, does not replace): `pricing-strategist` (range-not-number
  rule; WTP/model picker). Do not reimplement its documented-pending scripts,
  and build no calculators (Bible Part 8 tools are mentions only).
