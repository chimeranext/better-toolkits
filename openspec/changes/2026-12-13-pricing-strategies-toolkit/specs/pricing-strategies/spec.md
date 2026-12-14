# pricing-strategies Specification

## Purpose

Nine flat pricing skills in `pricing-strategies-toolkit` that price the
feature or outcome, not the seat — grounded in the 2026-12-13 scrapes,
Paddle/ProfitWell primary sources, and the Pricing Bible (1one.shop) as a
taxonomy scaffold (not authority), extending (not replacing) upstream
`pricing-strategist`. Every requirement below is bounded by the
evidence-discipline requirement at the end.

## Requirements

### Requirement: Price by outcome, not seats

The toolkit SHALL provide `price-by-outcome-not-seats`: define the contract
outcome metric (specific number, baseline, target, window) before any price,
specify the counting rule and who audits it, prove provider unit economics
per attempt, and apply failure gates (unmeasurable outcome, provider cannot
control inputs, tiny volume) grounded in Bible §2.2 value-based pricing and
§6.3 subscription-metric counterweights (guide claims), Paddle's value-metric
framing (value metric = what you charge for; pure metric must be measurable
and trusted/agreed, else a named proxy), and the OaaS/AaaS scrapes plus the
Yucheng trust critique. High Alpha 2025 and a16z Dec-2024 corroboration SHALL
be used attributed with correlation/commentary limits, never as causal proof.

#### Scenario: Outcome contract specified before price

- **WHEN** a buyer asks to be charged per outcome (e.g. per resolution)
  or to adopt a Paddle-style value metric
- **THEN** the protocol requires the named metric (or named proxy), baseline,
  target, counting rule, and audit path in writing before any per-outcome
  price is proposed, and routes model/WTP/range decisions upstream to
  `pricing-strategist`.

#### Scenario: Self-judged outcome rejected

- **WHEN** the seller would define, count, and charge for the outcome with no
  buyer audit path
- **THEN** the protocol names it an anti-pattern (referee = player, per the
  Yucheng critique) and requires caps/hybrid/audit guards or a different model.

### Requirement: Price features, not capacity tiers

The toolkit SHALL provide `price-features-not-capacity-tiers`: unbundle plans
into priced features/events (per published listing, per signed contract, per
collected rent, per resolved maintenance as labeled proposal examples)
instead of capacity quotas with identical features per tier, judged against
Bible §6.2 (Good/Better/Best roles, 60–75% target tier as guide claims,
meaningful not artificial differentiation) with the WebProp scrape as
counterexample.

#### Scenario: Capacity-only tiers detected

- **WHEN** tiers differ only by seats/properties/credits quotas while the
  feature table is identical
- **THEN** the protocol surfaces the WebProp numbers exactly (including its
  named exceptions) and proposes per-event definitions with counting rules,
  cross-referencing upstream packaging design instead of duplicating it.

### Requirement: Analyze channel fee stacks

The toolkit SHALL provide `analyze-channel-fee-stacks`: itemize host fee,
guest fee, cleaning/payment/subscription layers per channel; split host-net
from guest-total; compute effective take rate by stay-length bucket; and
compare flat annual vs per-booking commission by break-even volume, using
Airbnb/Vrbo/Furnished Finder/PadSplit evidence and Bible Part 3 / §1.2
layered-stack method (processor fees included, guide claims).

#### Scenario: Flat vs commission compared on break-even

- **WHEN** a host chooses between a flat annual channel fee and per-booking
  commission for a stay-length profile
- **THEN** the protocol computes break-even gross from attributed inputs
  (labeled illustrative arithmetic), adjusts for PMS/connection-path tiers
  and guest-total effects, and states service-bundle caveats.

### Requirement: Price with market-data APIs

The toolkit SHALL provide `price-with-market-data-apis`: select endpoint
classes at purchase under the token-gated enterprise model (AirDNA evidence:
token via account manager, ingestion team required, Smart Rates by Airbnb
property ID), source subscription-metrics history integration-first via
supported integrations (Paddle/ProfitWell Metrics get-started evidence, with
manual/API fallback and its latency budget; Paddle Billing API cited for
token/environment pattern only, never conflated with Metrics), apply Bible
§2.3 competitive sanity-check and §6.5 monitoring/forecasting/optimization
volume criteria (guide claims), and compute data cost per priced unit. No
enterprise price SHALL be claimed where scrapes expose none.

#### Scenario: API purchase gated on ingestion capacity

- **WHEN** a team proposes buying a market-data API without an ingestion
  environment/team
- **THEN** the protocol blocks the purchase recommendation, citing the
  AirDNA help scrape's explicit ingestion requirement and the per-priced-unit
  cost formula.

### Requirement: Anchor pricing on cost, value, and competition

The toolkit SHALL provide `anchor-pricing-on-cost-value-competition`: estimate cost, value,
competition (3–5 closest), and willingness-to-pay independently; apply the
Bible §1.3 spread diagnostic (>50% span = uncaptured value, guide claim);
classify value (use/exchange/subjective/perceived, §1.4); and choose one
Pricing Triangle positioning (§1.5: premium 70–90% of value ceiling, value
40–60%, cost-leadership 110–130% of cost floor per its table), naming the
unconscious default as anti-pattern. Model/methodology choice itself SHALL
route upstream to `pricing-strategist` (single cross-reference:
`references/upstream-pricing-strategist.md`); no local methodology skill
exists in this taxonomy.

#### Scenario: Missing dimension diagnosed

- **WHEN** a price is challenged as too low/high without a stated basis
- **THEN** the protocol produces the four independent estimates with sources,
  the spread result, and a single conscious positioning — instead of
  repricing from cost alone.

### Requirement: Apply pricing psychology ethically

The toolkit SHALL provide `apply-pricing-psychology-ethically`: anchoring, decoy
effect, charm pricing, framing (loss vs gain), and loss aversion (Bible
Part 4, lift figures as attributed guide claims/ranges) applied only after
cost/value fundamentals are fixed, with the Bible's
cannot-rescue-a-mispriced-product guardrail and a no-dark-pattern gate (real
anchors, purchasable decoys, conspicuous renewal terms, real deadlines),
reconciling the decoy technique with upstream packaging anti-pattern
detection.

#### Scenario: Technique requested on a mispriced offer

- **WHEN** a psychology technique is requested for an offer whose price sits
  below its cost-plus floor or above its value ceiling
- **THEN** the protocol stops at the fundamentals gate and routes to the
  core-decision skills instead of applying the presentation technique.

### Requirement: Measure subscription pricing health

The toolkit SHALL provide `measure-subscription-pricing-health`: define MRR,
MRR churn, LTV, CAC from Paddle/ProfitWell primary definitions (plus ACV,
LTV:CAC, NRR, and gross margin from operator billing data against Bible
§6.3/§3.7 guide-claimed bands, incl. LTV:CAC ≥3:1 target); name one Compass
Metric with its caution metric; decompose net-new MRR into new vs existing
(upgrades minus downgrades/churn); report segment/cohort **ranges**; and
state the annual-vs-monthly and churn tradeoffs explicitly, attributing the
annual 3–5x LTV claim as "Bible cites ProfitWell (now Paddle)" and the
discounting-vs-LTV claim to Paddle (headline claim, test on cohorts).

#### Scenario: Blended ratio presented as health

- **WHEN** a single company-wide LTV:CAC is offered as proof of health
- **THEN** the protocol requires segment/cohort ranges and the three-leak
  decomposition (acquisition, retention, margin) before any conclusion.

### Requirement: Review and raise prices annually

The toolkit SHALL provide `review-and-raise-prices-annually`: the Bible §5.1
five-step annual audit (guide-claimed 4–8 h per major line), §5.2 raise
communication (60-day notice pattern, brief routine framing), §5.3 discount
discipline (only volume/retainer/non-profit/slow-period/early-payment
categories legitimate per source; value-adds otherwise), §5.4 contract
pricing terms incl. late interest (pattern checklist, not legal advice), and
§5.5 negotiation value ladder.

#### Scenario: Raise postponed into a shock

- **WHEN** prices have been frozen for multiple years
- **THEN** the protocol schedules the audit and a routine noticed raise with
  a pre-registered churn/NRR measurement, instead of a single large
  unannounced increase.

### Requirement: Price across borders and currencies

The toolkit SHALL provide `price-across-borders-and-currencies`: cost the FX layers (Bible
§6.4: 1–3% spread plus 1–2.5% processor conversion fee, guide claims), track
VAT/GST registration thresholds per jurisdiction (EU/UK/AU/CA/Japan as in
source, re-verified against current law), and decide per market between
absorbing conversion in USD pricing at low volume and local-currency pricing
with a 2–3% buffer at higher volume.

#### Scenario: Volume approaching a VAT threshold

- **WHEN** cross-border digital sales approach a guide-cited registration
  threshold in a jurisdiction
- **THEN** the protocol flags a registration decision (with lead time) and
  records threshold headroom per market instead of discovering the duty
  after crossing it.

### Requirement: Evidence discipline (safety of claims)

The toolkit SHALL attribute every market figure to its scraped source slug,
Paddle/ProfitWell page, or Pricing Bible section with its limit; SHALL treat
the Bible as a taxonomy scaffold, not authority (statistics written
attributed — "Bible cites ProfitWell…" where second-hand — or dropped;
anonymized case studies and worked examples only as attributed illustrative
appendix labeled unverifiable; ranges preferred over point numbers; blog
claims labeled as claims); SHALL attribute Paddle comparative/discounting
claims to Paddle and High Alpha growth figures as correlation (never
causation); SHALL label every forward-looking recommendation as a proposal;
SHALL NOT present vendor-blog or guide claims as market facts, SHALL NOT cite
the shell-only `apidocs.airdna.co` or nav-shell Paddle landing scrapes for
any behavior, SHALL NOT conflate Paddle Billing API with ProfitWell Metrics
API, SHALL NOT invent Avail prices, enterprise API prices, cleaning fees,
Bible source URLs, Paddle contents beyond the scrapes, High Alpha/a16z URLs
or methods, or YouTube content beyond titles, and SHALL NOT build calculators
or reimplement upstream `pricing-strategist`'s documented-pending scripts.

#### Scenario: Claim exceeds sources

- **WHEN** a draft claim would exceed the scraped/Paddle/Bible evidence base
- **THEN** the protocol text states "insufficient data in source" (or
  attributes the figure as cited-by) instead of inventing a number, and the
  stopping condition is reported in the evidence file.
