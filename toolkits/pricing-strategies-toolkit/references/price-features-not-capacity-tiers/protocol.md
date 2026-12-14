# Skill `price-features-not-capacity-tiers` — protocol SSOT

"Póngale precio al feature": unbundle a plan into priced features/events
(per published listing, per signed contract, per collected rent, per resolved
maintenance — **design examples, proposals, not market facts**) instead of
capacity quotas (seats / properties / credits) where every feature is in
every tier and only the quota changes.

> Evidence discipline: the worked counterexample is the WebProp pricing-page
> scrape, quoted with its limits. Event definitions and example prices in the
> workflow are **proposals** to validate with `pricing-strategist`; no scraped
> source prices these events for your product.

## Purpose

Replace (or supplement) capacity-tier packaging with per-feature/per-event
pricing where the billable unit is a discrete, countable thing the buyer
actually consumed — so a customer who publishes one listing does not buy a
100-property quota, and a customer who uses one feature does not subsidize
the quota other tiers waste.

**Pricing Bible grounding (taxonomy v3).** Bible §6.2 (tiered pricing
architecture) is the criterion this skill applies with events instead of
quotas: Good = entry (guide claim: 70–80% of Better price, 15–25% of
customers), Better = target/best-value (guide claim: 60–75% of customers —
the "60–75% target tier"), Best = premium anchor (130–180% of Better price,
10–20% of customers), with the guide's rule that feature differentiation
must be "clear and meaningful — not arbitrary or artificial" (its wording in
substance). Bible §3.7 (SaaS pricing) adds the worked shape: three tiers
whose differentiation is projects/storage/support/SSO, with a worked-example
funnel role for the entry tier. The WebProp capacity pattern below stays the
counterexample, judged against that Bible criterion: quotas that change
while features stay identical are differentiation by capacity, not by
meaningful feature — unless the capacity itself is the valued thing. All
Bible percentages are that guide's claims, attributed in the evidence table.
The Bible is a scaffold, not authority: its worked examples (e.g. §3.7
Example 9) are illustrative appendix material (unverifiable here).

## When / when not

**Use when**

- Features are consumed as discrete events with a clean count (a listing
  published, a contract signed, a rent collected, a maintenance ticket
  resolved) and the buyer can see the count.
- Usage varies wildly across customers, so a flat capacity quota makes small
  users overpay and heavy users hit a wall.
- The current tiers gate by capacity while the feature table is identical
  across tiers (see the WebProp counterexample).

**Do not use when**

- The feature is always-on platform capability (hosting, security, uptime)
  with no per-event count — keep a base platform fee instead (proposal).
- Events cannot be counted unambiguously (counting-rule disputes will eat the
  margin; apply the counting/audit discipline of
  `price-by-outcome-not-seats` steps 2–3).
- Buyers need bill predictability more than granularity and volume is stable —
  a simple tier may be the better proposal; decide with the upstream
  `pricing-strategist` packaging designer, which already owns tier design.

## Workflow

1. **Inventory real consumption (proposal).** List candidate billable events
   from product usage, not from the marketing feature list. For each, write
   the countable event definition before any price:
   - *Per published listing* (proposal definition): a listing that goes live
     to buyers/tenants; drafts excluded — contrast WebProp, whose scrape
     counts "every property … drafts and sold ones included" toward its
     property quota.
   - *Per signed contract* (proposal): a contract reaching executed/signed
     state for both parties, not merely sent.
   - *Per collected rent* (proposal): rent funds settled to the landlord,
     not merely requested or scheduled.
   - *Per resolved maintenance* (proposal): a ticket closed with resolution
     recorded, not merely opened or replied to.
   These four are the contract's design examples. They are **proposals, not
   market facts**; the scrapes do not price them.
2. **Classify every feature: discrete event vs always-on capability.**
   Always-on capabilities (the WebProp scrape marks website, own domain,
   portal integration, Copilot AI etc. "Included" in all plans) belong in a
   base fee (proposal); discrete events get the per-event price. Forcing an
   always-on capability into per-event billing invents a fake meter.
3. **Price the event against value and cost — upstream, with a range.**
   Use `pricing-strategist` for the model choice and Van Westendorp
   willingness-to-pay range; this skill emits the event definition and a
   proposal range, never a single invented market price. Check provider
   marginal cost per event including failures (sent-but-unsigned contract,
   failed rent collection) using the unit-economics discipline in
   `price-by-outcome-not-seats` step 5 (proposal).
4. **Compare against the capacity-tier alternative for the same customer.**
   Proposal test: compute the median customer's bill under (a) today's tier
   quota and (b) base + per-event. If (b) only wins by billing customers for
   events they do not value, the unbundling is a price rise in disguise —
   say so in the recommendation.
5. **Keep the upgrade path honest.** If tiers remain, each tier step must add
   a priced feature, a lower event price, or a genuinely used capacity
   increment — not a bigger unused quota. This is the upstream packaging
   designer's anti-pattern detection (decoy tier, feature dump, no upgrade
   trigger); run it there rather than duplicating it here.
6. **Anti-pattern sweep** (checklist below) before publishing prices.
7. **Publish the counting rules with the prices (proposal).** What counts,
   when it resets (if ever), what happens on refund/failure/duplication, and
   where the buyer sees the count. Capacity quotas hide these questions;
   per-event pricing cannot.
8. **Choose the paywall pattern before the tier shape (RevenueCat playbooks,
   vendor docs).** Two entitlement-gating patterns from the guides' own
   definitions: **hard paywall** — purchase required before access to paid
   content/features, presented full-screen with no bypass, typically one
   entitlement granting all features (guide's recommendation); the guide's
   when-to-use: high-value content/functionality, high unit economics (e.g.
   AI-driven per-user costs), clear value proposition, high-WTP audience.
   **Freemium** — core free features first, premium features gated per
   entitlement, paywall as dismissible contextual prompt (never block free
   content); the guide's when-to-use: clear free→paid upgrade path (gating or
   usage limits), low marginal cost per user, free users as growth drivers
   (sharing/referrals), competitive pressure to try before subscribing.
   Entitlements (access level unlocked by purchase) are the mechanism in both
   — map each priced event from step 1 to an entitlement, or it is not
   actually gated. Proposal decision: hard-paywall only when the step-3
   marginal-cost/value test matches the guide's conditions; otherwise
   freemium with the free set defined *before* the premium price. Reference
   implementations for the web-checkout side (cite, do not copy):
   Paddle's mobile-web-payments starter and Next.js starter kit, and Paddle's
   web monetization kit landing/paywall/checkout template. Migration guard
   (RevenueCat paid→subscriptions blog, vendor lesson): when re-pricing an
   already-paid product, handle existing buyers explicitly (e.g. grandfather
   verification) instead of silently re-charging them — proposal pattern,
   verify current store rules yourself.

## Evidence table

| Source | Claim (as scraped) | Limit |
|---|---|---|
| `webprop-pricing` (WebProp pricing page, Costa Rica CRM) | Lite $29.99 / Pro $49.99 / Max $99.99 USD/mo monthly launch prices (annual −20%); tiers differ mainly by capacity: users 5/10/25, properties 10/50/100, automations 10/50/100, storage 10/50/100 GB, AI credits 1,000/3,000/5,000 per month, e-signature and Copilot Images requests per month. Copy says Lite gives "every feature" and Pro "includes every feature". Add-ons: extra agent/10 properties/1,000 AI credits at $9.99/mo ($7.99 annual-billed) on Pro/Max. Payments via Dodo Payments as Merchant of Record. | Vendor's own launch pricing page ("after the first 100 agencies" prices differ; prices before tax). The feature table is *mostly* "Included" in all tiers but not literally all: mobile app is "Not available" on Lite, and Extended Support ($299.94/mo) is Pro/Max only. Quote the table, not the slogan. |
| `avail-screening`, `avail-credit-check`, `avail-lease-agreement`, `avail-rent-collection`, `avail-maintenance-tracking`, `avail-rent-analysis` (Avail landlord pages) | A landlord stack sold as separable capabilities: tenant screening (TransUnion credit/background/eviction), credit & background check, lease agreements/e-signing, online rent collection (incl. FastPay), maintenance tracking, and rent-price analysis/comps — each with its own page and workflow. Screening pages state landlord *or* applicant can cover the screening fee, and tenants can share an already-paid Renter Profile with multiple landlords. | **Avail pages exposed no public prices in the scraped text** (a "Pricing" nav link exists; cost FAQs are listed but their answers are not in the scrape). These pages support "unbundled capability catalogue" as a packaging pattern only — never a price point. |
| `pricing-strategist` (upstream local skill, not a scrape) | Model picker, Van Westendorp WTP → acceptable-price range, Good/Better/Best packaging designer with anti-pattern detection (decoy tier, feature dump, no upgrade trigger). Canon: Skok, Tunguz, Ramanujam, van Westendorp, ProfitWell. | Its three scripts are documented-pending in that skill ("do not fake them"). This toolkit cross-references it; it does not reimplement or claim those scripts. |
| Pricing Bible §6.2 (1one.shop guide) | Tiered architecture roles: Good entry 70–80% of Better price (15–25% of customers), Better target 60–75% of customers, Best premium anchor 130–180% of Better price (10–20%); differentiation must be clear and meaningful, not arbitrary/artificial (guide claims). | Vendor-published guide percentages are its claims. Use as the criterion judged against WebProp below (proposal), verify mix on your own sign-ups. |
| Pricing Bible §3.7 (same guide) | SaaS tier worked example: Starter $19 / Professional $49 / Enterprise $99 per user/month differentiated by projects, storage, reporting, SSO, support; entry tier as acquisition funnel in the example (60% upgrade claim in example). | Guide's hypothetical worked example (Example 9) — illustrative appendix,
   unverifiable here, not a measured company. SaaS chapter is mapped into this skill and `measure-subscription-pricing-health` per taxonomy v3/v5; it creates no separate industry skill. |
| RevenueCat playbooks — hard paywall + freemium guides (vendor docs) | Hard paywall: purchase before access, full-screen no-bypass, single all-features entitlement recommended; when-to-use = high value/unit economics (AI per-user costs), clear value prop, high WTP. Freemium: free core first, premium gated by entitlement, dismissible contextual prompts; when-to-use = clear upgrade path, low marginal cost/user, free users as growth drivers, try-before-subscribe pressure. Entitlements = access unlocked by purchase. | Vendor documentation/playbooks. When-to-use lists are the guides' own conditions, not measured outcomes; no conversion figures claimed here. |
| Paddle starters + web monetization kit (reference implementations) | `paddle-mobile-web-payments-starter`: Next.js marketing/pricing page + Paddle web checkout openable from an iOS app. `paddle-nextjs-starter-kit`: three-tier localized pricing page, integrated checkout, auth, webhook sync (Paddle Billing, not Classic). Web monetization kit: landing + paywall + web checkout template deployable in minutes (Paddle claim) with pricing-flexibility note (sales/bundles beyond App Store). | Reference implementations only — cited, not copied or endorsed; verify current starter contents live. Kit's net-proceeds fee-savings figure is a Paddle marketing claim (see `analyze-channel-fee-stacks` evidence), not used as a price input here. |
| RevenueCat blog — converting a paid iOS app to subscriptions (2020, updated 2024) | Migration lessons: one-time paid pricing sustainability argument (99¢→70¢ LTV after store cut as its example arithmetic); keep current buyers handling — grandfather/entitlement verification (e.g. original purchase version) instead of forcing re-purchase. | Vendor engineering blog, dated. Example economics are its illustrations; store-rule/process details must be re-verified before any migration (proposal pattern only, step 8). |

## Worked pattern / counterexample (from the scrapes)

**Counterexample — WebProp capacity tiers.** The scrape's own summary claims
each plan gives/includes "every feature", and the comparison table marks most
features "Included" in Lite, Pro, and Max alike. What actually changes across
tiers is capacity: 5→10→25 users, 10→50→100 properties, 1,000→3,000→5,000
monthly AI credits, storage, automation counts — plus add-on packs priced
per extra agent / 10 properties / 1,000 credits. Two predictable buyer
questions capacity pricing cannot answer: *"I use electronic signature but
have 6 properties — why must I buy the 50-property tier?"* and *"Why do
drafts and sold properties count against my quota?"* (the scrape states both
count). Per-feature pricing (proposal) would price the used events —
published listings, signature requests, collected rents — and let capacity
be a consequence, not the product. Note the honest exceptions in the same
table (mobile app, Extended Support, support response targets): a real
unbundling audit must reproduce the table exactly, not the "every feature"
slogan.

**Pattern — Avail's capability catalogue (no prices).** Avail presents
screening, credit/background, leases, rent collection, maintenance, and rent
analysis as separate entry points with separate artifacts (a screening
report, a signed lease, a settled rent payment, a maintenance ticket, a comps
report). That is the unbundled shape this skill proposes: each capability
has its own countable output. Because the scraped text exposes no prices,
Avail supports the *shape* only; any per-event amount is a proposal to be
validated upstream.

## Anti-patterns

- **Feature dump**: every feature listed identical in every tier; the tier
  difference is only a quota (upstream `pricing-strategist` already flags
  this in its packaging designer — do not duplicate, cross-reference).
- **Decoy tier**: a middle/high tier nobody is meant to buy, existing only to
  make another tier look cheap (upstream packaging designer).
- **Capacity gate without value link**: charging for seats/properties/credits
  the buyer cannot connect to value received — e.g. drafts and sold records
  consuming property quota (WebProp scrape), or monthly AI credits that
  expire before the work they were bought for happens. The WebProp scrape
  states credits restart on the first of each month; whether that matches
  buyer value is a proposal-side question, not a scraped fact.
- **Fake meter**: per-event billing invented for an always-on capability with
  no real event.
- **Countable-event ambiguity**: "signed" undefined, "collected" undefined,
  duplicates/refunds uncounted — disputes replace revenue.
- **Quota-by-stealth**: unbundled prices that reassemble, for the median
  customer, to a higher bill than the tier they replaced, without added value.
- **Hard paywall without the conditions**: full-screen purchase gate where
  marginal cost is low, value is unproven, or the audience expects to try
  first (the freemium guide's when-to-use, inverted) — proposal guard from
  step 8.
- **Ungated entitlement list**: features priced on paper with no entitlement
  actually controlling access per event.

## Cross-references

- `price-by-outcome-not-seats` — sibling (core decision): per-event is the fallback meter
  when a full outcome price fails its trust/control gates; its steps 2–3 and
  5 supply the counting and unit-economics discipline reused here.
- `analyze-channel-fee-stacks` — sibling (market inputs): when events are bookings/rentals on
  a channel, compare the *total* fee stack per event across channels.
- `price-with-market-data-apis` — sibling (market inputs): per-listing/per-address pricing
  often needs bought comps as a paid input (e.g. a priced rent-analysis
  feature); cost that input per priced unit there.
- Upstream `pricing-strategist` (`references/upstream-pricing-strategist.md`): Bible §6.2 tier roles (60–75% target tier) are applied after upstream methodology/packaging choices, not instead of them.
- `anchor-pricing-on-cost-value-competition` — sibling (core decision): positioning (premium/value/cost-leadership) decides which tier is the meaningful differentiator.
- Upstream (extends, does not replace): `pricing-strategist`
  (`toolkits/revenue-growth-toolkit/skills/pricing-strategist/`) — model
  picker, Van Westendorp WTP range, and the Good/Better/Best packaging
  designer (decoy/feature-dump detection). Its canon (Skok / Tunguz /
  Ramanujam / van Westendorp / ProfitWell) is upstream; its scripts are
  documented-pending there — do not reimplement or claim them.
