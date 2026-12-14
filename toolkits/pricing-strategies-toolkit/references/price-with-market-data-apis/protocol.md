# Skill `price-with-market-data-apis` — protocol SSOT

Buy market data into pricing deliberately: token-gated enterprise APIs (the
AirDNA model — endpoints chosen at purchase, ingestion team required), Smart
Rates/comps as paid inputs, build-vs-buy criteria, and the cost of data per
priced unit.

> Evidence discipline: endpoint classes and access mechanics below are quoted
> from the AirDNA scrapes with limits, plus Paddle/ProfitWell Metrics source
> pages (primary) for subscription-metrics ingestion. **No enterprise API
> price appears in the scrapes** — any cost figure for your own decision is a
> proposal built from a vendor quote you obtain, never from this protocol.
> Pricing Bible figures here are guide claims (dated tool prices) — the Bible
> is a taxonomy scaffold, not authority.

## Purpose

Decide whether a price should be fed by bought market data (occupancy, ADR,
comps, daily rate recommendations), which endpoint classes to buy, what
ingestion capacity the purchase obliges, and what the data costs per unit you
price — before signing a token-gated enterprise contract.

**Pricing Bible grounding (taxonomy v3).** Bible §2.3 (competitive pricing)
sets the job bought data performs: a sanity check against 3–5 closest
competitors (guide heuristic: within 10% of the competitive median validates
a floor–ceiling price; far outside means investigate) — market-data APIs feed
that check and the ceiling/floor inputs, they do not define price. Bible
§6.5 (AI in pricing) adds the tool-selection ladder (guide claims): AI for
competitive monitoring and demand forecasting (mature/accessible), caution
on full price optimization (needs substantial data volume + maintenance);
optimization justified around 1,000+ SKUs and 12+ months of sales data in its
example, tool investment typically at 100+ SKUs or 5+ competitor sets (guide
claims), with named tools (Prisync/Competera/Price2Spy for e-commerce;
Baremetrics for SaaS) whose prices in the guide are dated claims to verify
with vendors. One naming correction from the primary sources: ProfitWell is
now part of Paddle, and its Metrics ingestion mechanics below come from
Paddle's own help pages — where the Bible cites ProfitWell figures, cite the
chain as "Bible cites ProfitWell (now Paddle)". Proposal integration: steps
2–4 below (endpoint classes + ingestion obligation) are the AirDNA-shaped
version of that ladder — the Bible tells you *when* automation pays; the
scrapes tell you what the token/endpoint/ingestion commitment actually looks
like.

## When / when not

**Use when**

- Prices are set per listing/address/market and move with local demand
  (short-term rental nightly rates, rent estimates, acquisition underwriting).
- Comps must be refreshed on a schedule the team cannot maintain by hand.
- The priced unit count is large enough that data cost per unit (step 5) is
  small against the value of being priced correctly (proposal judgment).

**Do not use when**

- Volume is a handful of units — a manual comps report (the Avail
  rent-analysis pattern: up to 10 nearby comparables) is cheaper than an
  enterprise token (proposal).
- There is no environment or team to ingest the data. The AirDNA enterprise
  help scrape states this as a requirement, not advice: "you will need an
  environment in place or a data engineering team to ingest the data."
- The needed endpoint class was not selected at purchase — the scrape states
  endpoints are chosen at purchase, so retrofitting access is a contract
  question, not a self-serve toggle (ask the account manager; do not assume).

## Workflow

1. **Inventory the priced units and the decision each data class feeds
   (proposal).** Map: nightly rate per listing → needs daily rate
   recommendations/comp pricing; rent set per unit → needs local comps and
   demand/vacancy; acquisition screening → needs market revenue/occupancy.
   Buy classes, not logos.
2. **Select endpoint classes at purchase (AirDNA model, as scraped).** The
   enterprise help scrape describes the mechanics: an API access token "will
   be set up at purchase by your account manager", and "you can choose the
   endpoints you want to access at purchase." Endpoint classes named there:
   Rentalizer estimate (`/rentalizer/estimate` — full report for an address,
   performance over the next twelve months), Listing Data (ADR, occupancy,
   revenue, reviews per property), Market Data (market trends), Market Search
   (is a location mapped, and as what market type), Property Availability
   (any date up to 12 months ahead), and Smart Rates (recommended daily rates
   searched by Airbnb property ID). Proposal: list the classes your step-1
   map needs *before* the purchase conversation, because the scrape presents
   endpoint selection as a purchase-time choice.
3. **Check the wider endpoint catalogue in the docs scrape.** `airdna-docs`
   lists market/submarket metrics (occupancy, average revenue, ADR, RevPAR,
   booking lead time, average length of stay, active listings, future daily
   pricing), listing exploration/history, **Fetch Comps for a Listing**,
   future pricing for a listing, and Rentalizer individual/bulk estimates.
   Proposal: verify in the live docs (not this protocol) that each needed
   operation exists for your geography and channel before contracting.
   Limit: `apidocs.airdna.co` scraped as a 10-character shell ("AirDNA API")
   — **insufficient data in source** for any API-reference detail; never cite
   it for endpoint behavior.
4. **Budget the ingestion obligation (proposal).** Cost lines the purchase
   creates: token/contract cost (quote-only — no price in the scrapes),
   engineering environment and upkeep to ingest/refresh, mapping your units
   to the vendor's markets/listings (Market Search exists precisely to check
   coverage), and monitoring for stale or unmapped units. The scrape's
   requirement ("environment … or a data engineering team") is the minimum
   staffing claim; treat any smaller plan as a named risk.
5. **Compute data cost per priced unit (proposal formula).**
   `data cost / priced unit = (contract cost for the term + ingestion build
   and upkeep for the term) / units actually priced from the data in the
   term`. Units bought but never priced (unmapped markets, unused endpoints)
   raise the ratio — count only units priced. Worked shape (illustrative
   numbers, **proposal, not market data**): a team pricing 40 listings nightly
   for a year amortizes the same contract over 14,600 listing-nights; the
   same contract for 3 listings is a different decision. Fill the formula
   with the vendor quote and your counts; compare the result against the
   margin gained per correctly priced unit estimated from your own bookings.
6. **Build-vs-buy criteria (proposal checklist).** Buy when: coverage exists
   for your markets (verify via Market Search class), refresh cadence beats
   in-house collection, and ingestion capacity exists (step 4). Build/skip
   when: few units, stable local comps obtainable manually (Avail pattern
   below), or the priced decision tolerates monthly manual updates. For
   subscription-metrics data specifically, apply the same ladder one level
   down (step 9): supported-integration ingestion first, manual/API entry
   only as the fallback. The
   AirDNA home scrape's "Dynamic pricing from $20 per listing" (Adapt) is a
   *per-listing product* price as marketed there — a different buying shape
   from the enterprise token API; do not conflate the two, and treat the
   figure as a dated marketing claim (limit below), not a quote.
7. **Validate estimates against your own outcomes before automating
   (proposal).** Backtest: compare Rentalizer 12-month projections and Smart
   Rate recommendations against your realized occupancy/revenue for a sample
   of units marked as estimates, not guarantees. The help scrape calls Smart
   Rates "recommended daily rates … helping you set the most optimized rate"
   — vendor language ("most optimized" is a claim, not a measured result in
   the scrape). Smart Rates are searched by **Airbnb property ID** per the
   scrape: inventory not on Airbnb needs a mapping answer from the vendor
   before purchase (insufficient data in source for non-Airbnb ID support).
8. **Cross-check with the non-API comps pattern.** Avail's rent analysis
   (scrape) shows the manual-report shape the API replaces or complements:
   up to 10 comparable rentals nearby (sq ft, bedrooms/bathrooms, year built,
   type, rent), mile-radius and zip-code low/medium/high benchmarks, demand
   and vacancy by county, six years of rent history for 1–4 bedroom units,
   and gross yield defined in the scrape as annual gross income divided by
   total property price. Proposal: use this shape as the acceptance test for
   any bought comps feed — if the API cannot answer these fields for your
   units, it is not yet pricing-grade.
9. **Source subscription metrics integration-first (Paddle/ProfitWell
   primary).** When the market data you need is your own subscription/billing
   history (the input `measure-subscription-pricing-health` consumes), Paddle's
   ProfitWell API get-started help describes the sourcing order: use a
   supported integration where one exists (the help surface lists connections
   for Stripe billing/gateway, Chargebee, Recurly, Zuora, Maxio, Braintree,
   Recharge, and others — verify the current list live, do not treat this
   enumeration as permanent); only without one, enter customers manually one
   at a time via the Customers tab or programmatically via the API. Budget
   the latency the same page warns about: manual/API changes can take
   sometimes up to an hour and a half to reflect in metrics — proposal: price
   decisions never run on same-hour metrics fresher than that path guarantees.
   Contrast, do not conflate: Paddle's Billing API reference (separate
   product) documents Bearer API-key auth with separate sandbox/live keys and
   URLs and a pinned version header — cited here only as the token/environment
   pattern; it is not the ProfitWell Metrics API and supports no Metrics
   behavior claim. Proposal test (step 5 formula applied): integration
   ingestion cost per priced subscription/cohort beats manual entry once
   volume passes the point where entry errors/latency would corrupt a price
   decision — compute it, do not assume it.

## Evidence table

| Source | Claim (as scraped) | Limit |
|---|---|---|
| `airdna-enterprise-api-help` (AirDNA Enterprise help article) | Token set up at purchase by account manager; endpoints chosen at purchase; Rentalizer via `/rentalizer/estimate`; listing data (ADR, occupancy, revenue, reviews); market data; market search; availability up to 12 months ahead; Smart Rates by Airbnb property ID; ingestion environment/team required. | Help article, not a price list: **no enterprise API price in the scrape**. "Most optimized rate" is vendor phrasing. |
| `airdna-docs` (AirDNA Enterprise API docs scrape) | Endpoint catalogue: market/submarket occupancy, revenue, ADR, RevPAR, lead time, length of stay, active listings, future daily pricing; listing search/history/"Fetch Comps for a Listing"/future pricing; Rentalizer individual and bulk estimates. | Scrape preserves operation names, not full request/response contracts or terms. Verify against live docs before contracting. |
| `airdna-apidocs` (apidocs.airdna.co scrape) | Only the text "AirDNA API" (10 chars per index). | **Shell-only scrape.** Supports nothing beyond the docs host existing; cite nothing from it. |
| `airdna-home` (AirDNA homepage scrape) | Product surface: Rentalizer address estimates, custom comp sets, dynamic pricing (Adapt), API access under Data Solutions; marketing line "Dynamic pricing from $20 per listing". | Marketing page: the $20/listing figure carries no terms (unit definition, minimums, period) in the scrape. It is the Adapt product line, not an enterprise API token price. |
| `avail-rent-analysis` (Avail page) | Comps report shape: up to 10 nearby comparables with attributes, radius/zip benchmarks, demand/vacancy, 6-year history, gross yield = annual gross income / total property price. | **No public price for the report in the scraped text.** Supports the comps *concept/acceptance fields* only. |
| `avail-screening` / `avail-credit-check` (Avail pages) | Adjacent paid-input pattern: third-party data (TransUnion reports) resold per screening event, payer selectable (landlord or applicant), reusable applicant profile. | No report price in scraped text. Supports "buy the data input, price the event" packaging only. |
| Pricing Bible §2.3 (1one.shop guide) | Competitive pricing as sanity check: 3–5 closest competitors, within-10%-of-median validation heuristic, investigate far-outside prices (guide claims). | Vendor-published guide heuristic; thresholds are its claims. Bought data feeds this check — it does not replace floor/ceiling derivation. |
| Pricing Bible §6.5 (same guide) | AI-in-pricing ladder: monitoring/forecasting mature, full optimization needs data volume + maintenance; tool-investment guide thresholds (~100+ SKUs or 5+ competitor sets; 1,000+ SKUs/12+ months in its optimization example, guide claims); named monitoring/SaaS tools with dated price claims. | Guide claims with dated tool prices — verify current vendor pricing/features yourself. Tool *mentions* only per taxonomy v3 (Part 8); this toolkit builds no calculators. |
| Paddle/ProfitWell — API get-started (help) | ProfitWell Metrics sourcing: supported integrations listed on the help surface (Stripe, Chargebee, Recurly, Zuora, Maxio, Braintree, Recharge, etc.); fallback = manual customer entry via Customers tab or programmatic API input; latency note: changes sometimes take up to ~1.5 hours to reflect in metrics. | Help-page scrape (nav-heavy). Integration list as presented there — verify current availability/terms live. Supports step 9's integration-first order and latency budget only. |
| Paddle — ProfitWell Metrics help landing | Existence of the ProfitWell Metrics help surface and product names in navigation (Metrics, Retain, Engagement). | **Nav-shell scrape** — supports no metric definition, endpoint, or behavior claim. Cited here so nothing is silently inferred from it. |
| Paddle — Billing API reference "About" | Billing API mechanics: REST/JSON, `Authorization: Bearer` API key, separate sandbox/live keys + base URLs, `Paddle-Version` pinning against breaking changes, `/event-types` as permission-free first call. | **Paddle Billing API, not ProfitWell Metrics API.** Cited only for the token/environment-separation pattern (step 9 contrast); never for Metrics ingestion behavior. |

## Worked pattern / counterexample (from the scrapes)

**Pattern — endpoints as the purchase unit.** AirDNA's help scrape makes the
buying unit explicit: you choose endpoints at purchase and receive a token
from your account manager. The docs scrape then shows why the choice matters:
"Fetch Comps for a Listing", future daily pricing, and bulk Rentalizer are
different endpoint families with different ingestion loads. Proposal reading:
write your step-1 decision map first, buy exactly those families, and price
the ingestion each family obliges (step 4) — the contract shape forces that
discipline.

**Pattern — integration as the ingestion team.** Paddle's ProfitWell
get-started page inverts the AirDNA problem: where a supported integration
exists, the vendor's connector *is* the ingestion environment, and manual/API
entry is the fallback with a stated latency cost. Proposal reading: before
budgeting a data-engineering hire (step 4), check whether the feed you need
is integration-shaped (billing/subscription history) or endpoint-shaped
(market/listing data) — the two shapes obligate different teams.

**Counterexample — buying the token without the team.** The same help article
warns an ingestion environment/team is needed "to utilize our API
effectively". A team that buys market/listing endpoints and leaves data
un-ingested pays the full contract for zero priced units — step 5's ratio
exposes it. Second counterexample: assuming Smart Rates covers your
inventory because the name is generic — the scrape keys Smart Rates by Airbnb
property ID, so non-Airbnb inventory coverage is unproven in-source (ask,
then verify with a sample, proposal step 7).

## Anti-patterns

- **Token without ingestion**: enterprise access bought, no environment/team
  to land the data (the scrape's explicit warning).
- **Endpoint shopping after signing**: discovering at week 6 that the needed
  family was not chosen at purchase.
- **Estimate-as-guarantee**: treating a 12-month Rentalizer projection or a
  Smart Rate recommendation as a promised outcome/revenue.
- **ID mismatch**: feeding Smart Rates an inventory key the API does not
  accept (Airbnb property ID per the scrape) without a mapping plan.
- **Shell citation**: citing `apidocs.airdna.co` (10-char shell scrape) as if
  it documented behavior.
- **Per-listing/product conflation**: using the Adapt "from $20 per listing"
  marketing line as an enterprise API budget.
- **Unpriced-unit amortization**: dividing contract cost by units bought
  instead of units actually priced (methods step 5).
- **Manual ingestion by default**: hand-entering subscriptions/API-pushing
  records when a supported integration exists, then pricing off data up to
  ~1.5h stale without budgeting the latency (Paddle get-started, step 9).
- **Billing/Metrics conflation**: citing Paddle Billing API auth/versioning
  as if it documented ProfitWell Metrics ingestion (different products,
  step 9).

## Cross-references

- `analyze-channel-fee-stacks` — sibling (market inputs): market-data-driven nightly rates
  feed the subtotal every channel fee % multiplies; re-run the stack when the
  data input changes the rate.
- `price-features-not-capacity-tiers` — sibling (core decision): a comps/analysis feature can
  itself be a priced event (proposal); cost its data input per event here.
- `price-by-outcome-not-seats` — sibling (core decision): if a vendor charges per priced
  outcome using market data, apply its who-defines/who-audits discipline to
  the data definitions.
- Upstream `pricing-strategist` + Bible §2.3/§6.5 (`references/upstream-pricing-strategist.md`): the competitive sanity check is the job bought data feeds; §6.5 tool-volume criteria gate optimization tools.
- `price-across-borders-and-currencies` — sibling (operations): per-market price levels need per-market data, not converted USD lists.
- Upstream (extends, does not replace): `pricing-strategist`
  (`toolkits/revenue-growth-toolkit/skills/pricing-strategist/`) — bought
  comps/AirDNA outputs are *inputs* to its WTP range and pricing model, not a
  replacement for buyer-side willingness-to-pay evidence. Its scripts are
  documented-pending there — do not reimplement or claim them.
