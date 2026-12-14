# Bibliography — pricing-strategies-toolkit evidence base

Scraped 2026-12-13 (Scrapling) into `/tmp/opencode/pricing-sources/<slug>.txt`,
indexed by `index.csv` (slug, URL, HTTP status, character count) in the same
directory. All 20 scrapes returned status 200 per that index. Every protocol
claim in this toolkit traces to a row below; a claim with no row is a labeled
**proposal**, not a sourced fact.

**Taxonomy v3 evidence rule (2026-12-13):** the Pricing Bible scrape
(`/tmp/opencode/pricing-bible.txt`, 1one.shop) is a taxonomy scaffold, **not
authority**: every statistic from it (ProfitWell underpricing %, +1% →
revenue lift, psychology lift ranges, macro tables) is written in the
protocols attributed ("Bible cites ProfitWell…" where the chain runs that
way) or dropped; its anonymized case studies and worked examples appear
only as attributed illustrative appendix material, labeled unverifiable;
ranges are preferred over point numbers; blog claims are labeled claims.
New primary sources were added for taxonomy v3 (Paddle acquired ProfitWell;
local scrapes in `/tmp/opencode/paddle-sources/`, 7 URLs below) plus two
controller-gathered corroborations (High Alpha 2025, a16z Dec-2024). The
Bible, the 7 Paddle-layer sources, and the 2 corroborations are listed
separately below so the count of the original 20 scraped web sources stays
exact. Skill names below are the taxonomy v5 final flat list (v2 names
restored per user ruling; the v3 renames were reverted): the only structural
change from v2 that stands is the deleted methodology picker, reconciled in
`references/upstream-pricing-strategist.md`. Taxonomy v4 additions
(RevenueCat/Paddle starters + five Paddle video transcripts) are listed in
their own section below; no new skills came from them.

## The 20 scraped sources

| # | Slug — URL | What it supports | Limits |
|---|---|---|---|
| 1 | `keycafe-history` — https://www.keycafe.com/s/blog/the-history-of-short-term-rentals | Long-run professionalization of short-term rentals; compliance (registration, guest reporting, tax filing, record retention) became a real fixed cost favouring operators with systems — the fixed-cost layer of a channel fee stack. | History/compliance essay (Feb/Aug 2026). No channel fee percentages or prices. |
| 2 | `furnishedfinder-airbnb-vs-vrbo` — https://www.furnishedfinder.com/blog/airbnb-vs-vrbo-for-owners | Primary fee-stack evidence: Airbnb ~3% host + ~14% guest, host-only ~14–16% cases (hotels/API PMS), Vrbo 5%+3% or recently ~$699/yr flat, PMS 5%/up-to-10% tiers, Furnished Finder ~$199/yr flat with no payment/tax handling, payout timing, guest-fee conversion note (~17% as cited from Airbnb). | Competitor comparison blog (Jan 8 2026), hedged figures ("about", "recently", "~"). The 17% figure is second-hand (Airbnb via Furnished Finder). |
| 3 | `padsplit-compare` — https://www.padsplit.com/blog/affordable-housing/airbnb-vs-vrbo-vs-extended-stay-vs-padsplit/ | Total-price-by-duration framing: service/cleaning/pet fees inflate Airbnb/Vrbo totals on longer stays; PadSplit 40–50% under traditional apartment (PadSplit 2023 as cited), weekly/bi-weekly rent, $19 application fee (refunded if not approved), ~$100 typical host move-in fee, $258 average move-in cost (Mar 2026), $317/month average saving as stated. | Vendor blog about its own product; savings figures are PadSplit-sourced claims. No cleaning-fee amount given. |
| 4 | `avail-renting-vs-vrbo-vs-airbnb` — https://www.avail.com/education/articles/renting-vs-vrbo-vs-airbnb | Framing contrast: fee/tax/damage downsides of vacation platforms vs steadier long-lease income; the landlord feature catalogue as one platform. | Dated Feb 2022 — oldest source here. "$924/month average" host figure is second-hand (Priceonomics as cited). Framing only, never current fees. |
| 5 | `avail-screening` — https://www.avail.com/landlords/online-tenant-screening | Screening as a discrete priced capability (TransUnion credit/background/eviction); landlord *or* applicant can pay the screening fee; reusable paid Renter Profile shareable across landlords. | **Avail pages exposed no public prices in the scraped text.** Supports unbundled-capability shape and payer-choice only. |
| 6 | `avail-credit-check` — https://www.avail.com/landlords/credit-and-background-check | Credit/background/eviction reports as separable per-applicant data products feeding a lease decision. | No price amount in scraped text (cost FAQ listed, answer not scraped). |
| 7 | `avail-lease-agreement` — https://www.avail.com/landlords/rental-lease-agreement | Lease creation/e-signing as a distinct capability (state-specific templates, unlimited digital signatures for uploaded leases; "Unlimited Plus" named for clause customization). | No public price in scraped text. Free-tier claims are the vendor page's own. |
| 8 | `avail-rent-collection` — https://www.avail.com/landlords/online-rent-collection | Rent collection as a distinct event capability (payment lists, automated late fees, FastPay next-day/3-business-day transfer as described); plans named "Unlimited / Unlimited Plus". | No public price in scraped text (cost FAQ listed, answer not scraped). |
| 9 | `avail-maintenance-tracking` — https://www.avail.com/landlords/maintenance-tracking | Maintenance tickets as a distinct capability with a resolution record (status, photos, expense amount per ticket). | No public price in scraped text. |
| 10 | `avail-rent-analysis` — https://www.avail.com/landlords/rent-analysis | Comps concept: up to 10 nearby comparables (sq ft, beds/baths, year, type, rent), mile/zip benchmarks, demand/vacancy, 6-year history (1–4 BR), gross yield = annual gross income / total property price. | No public price for the report in scraped text. Supports comps fields/acceptance shape only. |
| 11 | `airdna-docs` — https://docs.airdna.co | Enterprise API endpoint catalogue: market/submarket occupancy, revenue, ADR, RevPAR, lead time, length of stay, active listings, future daily pricing; listing search/history, "Fetch Comps for a Listing", future pricing; Rentalizer individual/bulk estimates. | Scrape preserves operation names, not full request/response contracts, auth terms, or prices. Verify in live docs. |
| 12 | `airdna-apidocs` — https://apidocs.airdna.co | Existence of the API-docs host only. | **Shell-only scrape** — 10 characters ("AirDNA API") per index. Supports no endpoint, price, or behavior claim. Never cite it. |
| 13 | `airdna-enterprise-api-help` — https://enterprise-help.airdna.co/en/articles/8185669-using-airdna-s-application-programming-interface-api | Buying mechanics: token set up at purchase by account manager, endpoints chosen at purchase, ingestion environment/data-engineering team required; Rentalizer `/rentalizer/estimate`, listing data (ADR/occupancy/revenue/reviews), market data/search, availability ≤12 months, Smart Rates by Airbnb property ID. | Help article (Nov 9 2026 in scrape). **No enterprise API price in the scrape.** "Most optimized rate" is vendor phrasing. |
| 14 | `airdna-home` — https://www.airdna.co | Product surface (Rentalizer, comp sets, dynamic pricing/Adapt, API access under Data Solutions); marketing line "Dynamic pricing from $20 per listing". | Marketing page; the $20/listing line has no unit/term definition in the scrape and is the Adapt product, not an enterprise token price. |
| 15 | `slashify-oaas` — https://slashifytech.com/blogs/saas-to-oaas-future-of-software | OaaS vendor claim set: pay for measurable outcomes (qualified leads, conversion, cost reduction) instead of access; named challenges (higher initial investment, data-quality dependence, skilled teams). | Vendor (agency) blog, Mar 2026. No pricing amounts, no measured results. |
| 16 | `expoders-oaas` — https://expoders.com/blogs/the-death-of-software-as-we-know-it-why-outcome-as-a-service-is-the-next-big-business-model | OaaS model definitions and example outcomes (leads, claims, tickets resolved, conversions, efficiencies); enterprise preference claims; named challenges (defining success metrics, data transparency, pricing complexity). | Vendor blog (Jun 2026). Illustrative examples only; no prices or measured outcomes. |
| 17 | `xamun-oaas` — https://www.xamun.ai/blog/oaas-replaces-saas | Positive contract pattern: named business metric with baseline+target agreed before code, day-1 instrumentation, weekly provider-owned governance; unit-economics argument that AI changes outcome-risk math. | Vendor positioning blog (Apr 2026). "AI handles 95%+ of the build" is an assertion without cost data in the scrape. |
| 18 | `chainweb-aaas-vs-saas` — https://chainweb.solutions/blog/aaas-vs-saas-difference-and-which-does-your-business-need | AaaS vs SaaS framing: per-task/per-outcome vs per-seat pricing, build-then-run cost shape, five-question candidate test (>50/week, writable rules, measurable correct, cross-system, cost of delay), low-frequency/high-complexity exclusion. | Vendor blog (updated Dec 2026 in scrape). Thresholds and "marginal cost approaches zero" are author claims, not measured data. |
| 19 | `yucheng-oaas` — https://yucheng.is/posts/oaas-saas-is-dead/ | Trust/types critique: who defines "resolution" ("Referee and player are the same" in the article's words), adverse selection/cherry-picking, determinism–flexibility paradox, impossible triangle (predictable revenue / outcome pricing / margins — pick two), caps/tiered/base+share as missing infrastructure; Intercom Fin $0.99/resolution and Zendesk $2/automated resolution **as cited there**. | Single-author critique (Feb 2026). $0.99/$2 and resolution-rate figures are cited by the article, not independently verified in this corpus. The 50K→200K bill-spike passage is the article's hypothetical. |
| 20 | `webprop-pricing` — https://webprop.co.cr/pricing | Capacity-tier counterexample with exact numbers: Lite $29.99 / Pro $49.99 / Max $99.99 USD/mo monthly launch (annual −20%), users 5/10/25, properties 10/50/100 (drafts and sold count), storage 10/50/100 GB, AI credits 1,000/3,000/5,000 monthly, per-month signature/image quotas, add-on packs $9.99 ($7.99 annual) per extra agent / 10 properties / 1,000 credits, Dodo Payments as Merchant of Record. "Every feature" copy vs a table that is mostly — not fully — identical (mobile app and Extended Support exceptions). | Vendor's own launch pricing page: "after the first 100 agencies" prices rise, prices before tax. Quote the table, not the slogan. |

## Pricing Bible (taxonomy v3 scaffold — not counted in the 20)

| Source | What it supports | Limits |
|---|---|---|
| `pricing-bible` — "The Pricing Bible: The Master Reference Guide for 2025", 1one.shop (local scrape `/tmp/opencode/pricing-bible.txt`; **no source URL is present in the scrape header — not invented here**) | Taxonomy scaffold (structure only, not authority): Part 1 foundations (§1.3 four dimensions, §1.4 value theory, §1.5 Pricing Triangle; §1.2 processor-fee layer) → `anchor-pricing-on-cost-value-competition`; Part 2 six methodologies (§2.1–§2.6) → covered by the upstream cross-reference `references/upstream-pricing-strategist.md` (no local skill in v3), with §2.2 grounding `price-by-outcome-not-seats`, §2.3 grounding `price-with-market-data-apis`; Part 4 psychology (§4.1–§4.5) → `apply-pricing-psychology-ethically`; Part 5 operating rhythm (§5.1–§5.5) → `review-and-raise-prices-annually`; §6.2 tiered architecture grounding `price-features-not-capacity-tiers`, §6.3 subscription metrics → `measure-subscription-pricing-health`, §6.4 cross-border → `price-across-borders-and-currencies`, §6.5 AI-in-pricing grounding `price-with-market-data-apis`; §3.2/§3.8 fee-stack method grounding `analyze-channel-fee-stacks`. | **Vendor-published guide (1one.shop, a calculator vendor selling pricing tools/calculators) used as scaffold, not authority. Every statistic (ProfitWell underpricing %, +1% → revenue/profit lift, psychology lift ranges, macro/processor tables) is that guide's claim — written attributed ("Bible cites ProfitWell…" for the §3.7 chain) or dropped; its anonymized case studies/worked examples are attributed illustrative appendix material only, labeled unverifiable; ranges preferred over point numbers. Never a market fact from this toolkit.** Dated 2025 context: VAT/GST thresholds, processor fees, and tool prices must be re-verified against current official/vendor sources. Its own §1.5 prose/table differ slightly on cost-leadership (110–120% vs 110–130%) — protocols quote the table and note it. |

### Explicitly NOT skills (taxonomy v3 boundaries)

- **Bible Part 3 industry chapters** (photography §3.1, food/bakery §3.3,
  freelance §3.4, tutoring §3.5, professional services §3.6, and the
  physical-goods sides of Etsy/handmade §3.2 / e-commerce §3.8): **bibliography
  references only** — out of scope for a software pricing toolkit. The SaaS
  chapter (§3.7) and the Etsy/e-commerce *fee-stack method* (§3.2/§3.8) are
  already mapped into `price-features-not-capacity-tiers`,
  `measure-subscription-pricing-health`, and `analyze-channel-fee-stacks`;
  no per-industry skill is created for them.
- **Bible Part 7 case studies** (§7.1–§7.5, anonymized): attributed
  illustrative appendix material only, labeled unverifiable — never workflow
  evidence and never market facts. The same appendix-only, unverifiable
  labeling applies to the Bible's numbered worked examples cited inside
  protocols (e.g. §3.7 Example 9, §5.2 Example 13).
- **Bible Part 8 calculator/tool lists** (§8.1–§8.4): mentioned in protocols
  where tool selection matters (e.g. §6.5/§8.2 tool names in
  `price-with-market-data-apis` and `measure-subscription-pricing-health`);
  **no calculators are built** in this toolkit — upstream
  `pricing-strategist` scripts are documented-pending there.

## Paddle / ProfitWell primary sources (taxonomy v3 — 7 URLs, not counted in the 20)

Local scrapes 2026-12-13 in `/tmp/opencode/paddle-sources/` (Paddle acquired
ProfitWell; ProfitWell help/metrics pages now live under paddle.com).
Primary for definitions and ingestion mechanics; vendor claims inside them
stay attributed claims.

| # | Slug — URL | What it supports | Limits |
|---|---|---|---|
| P1 | `paddle-pricing-strategy` — https://www.paddle.com/resources/pricing-strategy | Value-metric framing for `price-by-outcome-not-seats`: value metric = what you charge for (seat / 1,000 visits / CPA / GB / transaction…); pure metric must be measurable and trusted/agreed (churn-recovered, % of tax credits saved examples); proxy method (5–10 candidates, customer preference check; HubSpot contacts example); seat-pricing litmus (no unique seat experience). | Vendor resource/guide. Comparative claims (value-metric firms ~2x growth, ~half churn, 2x expansion) are Paddle claims, not verified here; streaming/Salesforce/Dollar Shave Club examples are its illustrations. |
| P2 | `profitwell-subscription-metrics` — https://www.paddle.com/help/profitwell-metrics/measure/subscription-metrics/using-your-saa-s-metrics | Primary definitions for `measure-subscription-pricing-health`: MRR (normalized monthly revenue from recurring items), MRR churn (monthly erosion of MRR), LTV, CAC, ARPU, SaaS Bookings, user churn; Compass Metric (one team goal, e.g. net-new MRR) + inverse/caution metrics (MRR-at-all-costs caution); headline discounting→lower-LTV claim attributed to Paddle. | Vendor help-center definitions. Discounting figure is a headline claim (underlying data not in scrape) — hypothesis to test on cohorts, not a target. No target bands claimed from this page. |
| P3 | `profitwell-growth-source` — https://www.paddle.com/help/profitwell-metrics/measure/subscription-metrics/where-is-your-growth-coming-from | Net-new decomposition for `measure-subscription-pricing-health`: total growth = net subscription revenue added in month (new + existing); growth from existing = upgrades − downgrades − churn. | Help-page definitions only; no growth benchmarks claimed. |
| P4 | `profitwell-api-get-started` — https://www.paddle.com/help/profitwell-metrics/setup/get-started/profit-well-api | Metrics ingestion ordering for `price-with-market-data-apis`: supported integrations first (help surface lists Stripe/Chargebee/Recurly/Zuora/Maxio/Braintree/Recharge connections); fallback manual Customers-tab entry or programmatic API input; latency sometimes up to ~1.5 hours to reflect in metrics. | Nav-heavy help scrape. Integration list as presented there — verify live. Supports ordering + latency budget only. |
| P5 | `paddle-profitwell-metrics` — https://www.paddle.com/help/profitwell-metrics | Existence of the ProfitWell Metrics help surface; product names in navigation (Metrics, Retain, Engagement). | **Nav-shell scrape** — supports no definition, endpoint, or behavior claim. Listed so nothing is inferred from it. |
| P6 | `paddle-api-reference-about` — https://developer.paddle.com/api-reference/about/ | Paddle Billing API pattern contrast for `price-with-market-data-apis`: REST/JSON, Bearer API key, separate sandbox/live keys + URLs, version pinning, `/event-types` first call. | **Billing API ≠ ProfitWell Metrics API.** Cited only for token/environment pattern; never for Metrics ingestion behavior. |
| P7 | `paddle-agent-skills-repo` — https://github.com/PaddleHQ/paddle-agent-skills | External validation of this toolkit's flat layout only: each skill in its own directory under `skills/` with a `SKILL.md`, mirrored into provider plugin folders. | Reference only — **no content copied**; the repo covers Paddle Billing integration skills (different domain), none of its instructions are used here. |

## Independent corroboration (controller-gathered, taxonomy v3 — not scrapes)

| Source | What it supports | Limits |
|---|---|---|
| High Alpha 2025 benchmarks (summary gathered by controller; no local scrape, no URL in evidence base) | Usage/outcome-pricing growers at median growth 100% vs 45% subscription peers — used in `price-by-outcome-not-seats` as market-direction corroboration. | **Correlation, not causation.** Sample/method not in this corpus; attribute every use; insufficient data in source for methodology detail. |
| a16z newsletter, Dec 2024 (gathered by controller; no local scrape, no URL in evidence base) | Independent commentary treating outcome-based pricing as the emerging AI/software pricing unit — used in `price-by-outcome-not-seats` as direction-only corroboration. | Newsletter commentary; no figure cited from it; insufficient data in source beyond the controller's summary. |

## RevenueCat + Paddle starters + videos (taxonomy v4 — not counted in the 20)

Local scrapes 2026-12-13 in `/tmp/opencode/pricing-sources2/` (8 files) and
`/tmp/opencode/pricing-videos/` (cleaned `.txt` transcripts from yt-dlp
auto-captions, plus raw `.vtt`). Vendor docs/playbooks and Paddle explainer
videos mapped into five protocols; no new skills. The mobile-web starter
was listed twice by the user in the source brief and is counted once here.

| # | Slug — URL | What it supports | Limits |
|---|---|---|---|
| V1 | `revenuecat-hard-paywall` — https://www.revenuecat.com/docs/playbooks/guides/hard-paywall | Hard-paywall pattern for `price-features-not-capacity-tiers`: purchase required before access to paid content/features, full-screen no-bypass presentation, single all-features entitlement recommendation; when-to-use (high value/unit economics incl. AI per-user costs, clear value prop, high WTP). | **Vendor doc (playbook).** Conditions are the guide's own; no conversion outcomes claimed. |
| V2 | `revenuecat-freemium` — https://www.revenuecat.com/docs/playbooks/guides/freemium | Freemium pattern: free core features first, premium per entitlement, dismissible contextual prompts; when-to-use (clear upgrade path, low marginal cost/user, free users as growth drivers, try-first pressure). Entitlements/products/offerings mechanics. | **Vendor doc (playbook).** Same limit as V1. |
| V3 | `revenuecat-paddle-app-to-web` — https://www.revenuecat.com/docs/web/guides/paddle-app-to-web | App-to-web flow for `analyze-channel-fee-stacks`: in-app paywall → web purchase link → Paddle checkout → redirect into app → entitlements; stated limits (one product per purchase, single-accent overlay, production domain approval). | **Vendor doc.** Setup/flow facts only; fees from your own quotes (protocol step 8). |
| V4 | `revenuecat-cli-blog` — https://www.revenuecat.com/blog/engineering/how-we-built-the-revenuecat-cli | Agent-operable CLI pattern (README agent-surface note): CLI designed for agents and humans — flags over pickers, errors over guesses, marked human-handoff steps; CLI alongside MCP rationale (local machine/project context). | Vendor engineering blog (Dec 2026 in scrape). Supports the prefer-CLI/APIs pattern note only. |
| V5 | `revenuecat-paid-ios-subscriptions` — https://www.revenuecat.com/blog/engineering/converting-a-paid-ios-app-to-subscriptions | Paid→subscription migration lessons for `price-features-not-capacity-tiers` step 8: one-time-price sustainability arithmetic (99¢/70¢ example as told there); keep-current-users handling (grandfather/entitlement verification vs forced re-purchase). | Vendor blog (2020, updated 2024). Dated; example figures are its illustrations; re-verify store rules before any migration. |
| V6 | `paddle-web-monetization-kit` — https://www.paddle.com/web-monetization-kit | Landing+paywall+web-checkout template; pricing-flexibility claim (sales/bundles beyond App Store). Net-proceeds claim attributed: fee savings "can grow net proceeds by 15–20%". | Vendor marketing page. 15–20% is Paddle's net-proceeds claim, **not a fee rate**; never entered in a stack. |
| V7 | `paddle-github-mobile-web-starter` — https://github.com/PaddleHQ/paddle-mobile-web-payments-starter | Reference implementation: Next.js marketing/pricing page + Paddle web checkout openable from an iOS app (global tax MoR, chargeback, Retain features as listed). | Reference only, not copied/endorsed. Starter contents/fees verify live. |
| V8 | `paddle-github-nextjs-starter-kit` — https://github.com/PaddleHQ/paddle-nextjs-starter-kit | Reference implementation: three-tier localized pricing page (200+ markets as stated), integrated Paddle Checkout, Supabase auth, webhook sync; Paddle Billing (not Classic). | Reference only, as V7. |

| Video ID | URL — title/topic | What it supports | Limits |
|---|---|---|---|
| Q1 | SSjhJ3JcmZY — https://www.youtube.com/watch?v=SSjhJ3JcmZY (RevenueCat+Paddle unify subscription revenue) | `analyze-channel-fee-stacks` step 8: unified web+app revenue in RevenueCat dashboard (iOS/Android/web, no-code claim as announced); Paddle tax compliance/chargeback/global payments as web-channel benefits. | **Transcript via yt-dlp auto-captions; explainer content attributed to Paddle.** Announcement marketing; auto-caption artifacts possible. |
| Q2 | 1wDktT0R9y8 — https://www.youtube.com/watch?v=1wDktT0R9y8 (NRR definition/calculation/improvement) | `measure-subscription-pricing-health`: NRR formula, >100%/<100% signals as presented, churn/downgrade/upsell levers. | Transcript via yt-dlp auto-captions; content attributed to Paddle. Explainer only (see P2 primaries for definitions). |
| Q3 | P-QOyh7u1hg — https://www.youtube.com/watch?v=P-QOyh7u1hg (marginal revenue vs marginal cost) | `anchor-pricing-on-cost-value-competition` step 1 marginal check: MR=Δrev/Δqty, diminishing returns, MR≥MC expansion logic, $2 worked example. | Transcript via yt-dlp auto-captions; content attributed to Paddle. Explainer arithmetic only. |
| Q4 | ycrgx3BVP08 — https://www.youtube.com/watch?v=ycrgx3BVP08 (growth-rate calculation) | `measure-subscription-pricing-health`: growth-rate formula + example; attributed chart claim public-SaaS growth 21% down from 28% (Paddle, dated in video). | Transcript via yt-dlp auto-captions; content attributed to Paddle. 21%/28% is a dated attributed claim — re-verify before use. |
| Q5 | m3P0jJ8T1-Q — https://www.youtube.com/watch?v=m3P0jJ8T1-Q (PLG+SLG motions with Paddle Billing) | `price-by-outcome-not-seats` growth-motion context: PLG+SLG consolidation, faster-cycle/cross-sell claims attributed to Paddle, $500→$1,000×10 demo as illustration. | Transcript via yt-dlp auto-captions; content attributed to Paddle. Demo/claims are the video's; no efficacy asserted. |

## Further reading — titles only (no transcripts claimed)

The following YouTube references were provided as **titles only** (distinct
from the five Paddle videos with yt-dlp transcripts in the v4 section above).
No transcripts were scraped or watched for these six titles, and no claim in
any protocol is drawn from them. Listed exactly as provided, as further reading
only:

- "6 Components of a SaaS Pricing Model"
- "SaaS Pricing Explained"
- "Willingness to Pay channel"
- "validate pricing before raising"
- "Value-Based Pricing"
- "pricing dictator"

Limit: **insufficient data in source** for any content claim about these
videos — titles only, no creators, URLs, dates, or transcripts in the
evidence base.

## Upstream local skill (not a scrape — counted separately from the 20)

- `pricing-strategist` — `toolkits/revenue-growth-toolkit/skills/pricing-strategist/SKILL.md`:
  model picker (subscription/usage/value/freemium/hybrid), Van Westendorp
  willingness-to-pay, Good/Better/Best packaging (decoy-tier / feature-dump /
  no-upgrade-trigger detection). Canon cited there: Skok, Tunguz, Ramanujam,
  van Westendorp, ProfitWell. Its scripts are documented-pending there; this
  toolkit extends and cross-references that skill and does not reimplement or
  claim its scripts. Single cross-reference file:
  `references/upstream-pricing-strategist.md` (what upstream covers, script
  surface, routing, and the taxonomy v2 → v3 reconciliation note).

## Methodological inspiration (adapted, not copied)

| Source | What it supports | Limits |
|---|---|---|
| `show-me-the-money` — https://github.com/iamzifei/show-me-the-money (cloned 2026-12-13 for analysis; CC BY-NC 4.0) | Pattern inspiration for `follow-the-money`: trifactorial revenue attribution (`revenue = customers × volume × price`) and explicit verification levels (V0–V3) as an evidence ladder. Adapted and rewritten as a forensic money-mechanism protocol; no text copied. | License is CC BY-NC 4.0 (commercial/OEM restricted). This toolkit keeps only the method ideas, re-expressed originally, with attribution; do not copy skill text from that repo into a redistributable artifact without a commercial license. |
