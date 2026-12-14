# Skill `analyze-channel-fee-stacks` — protocol SSOT

Analyze the **total price** across channels and durations — host fee + guest
fee + cleaning/payment/subscription flat fees — compute the effective take
rate by stay length, and decide when a flat annual fee beats per-booking
commission.

> Evidence discipline: every fee figure is attributed to its scraped source
> (mostly vendor comparison blogs, quoted with their hedges "about",
> "recently", "~"). Arithmetic on those figures is labeled **proposal /
> illustrative**; no figure here is a universal market rate.

## Purpose

Stop comparing channels on nightly rate alone. Build the full fee stack per
channel, split host-net from guest-total, and express cost as an effective
take rate per stay-length bucket so a flat annual fee and a per-booking
commission can be compared on the same axis.

**Pricing Bible grounding (taxonomy v3).** Bible Part 3 supplies the
six-layer stack method (materials/labor/overhead/platform fees/shipping/
packaging in §3.2's framing; e-commerce stack in §3.8: product, shipping,
payment processing, platform fees, advertising, overhead as guide-claimed
ranges) and Bible §1.2's processor-fee layer (2025 table claim: 2.7–3.5% +
$0.30) that must sit inside every channel stack in this skill. The Etsy
fee-stack numbers in §3.2 (listing $0.20, transaction 6.5% of price+shipping,
processing 3% + $0.25, typical combined 11.25% + $0.45 as guide claims) are
used here as a *method example* for itemizing layered fees — per taxonomy
v2, Part 3's physical-goods industry chapters are bibliography references,
not skills; no Etsy/photography/food/tutoring/freelance skill is created.
Channel-specific percentages for rentals still come from the scrapes below.
Bible statistics above stay attributed guide claims (scaffold, not authority);
no Bible case study is used as a channel fact here.

## When / when not

**Use when**

- The same property/room could list on multiple channels (per-booking
  commission vs flat annual listing vs weekly-rent model).
- Stay length varies (weekend nights vs 30+ day mid-term vs weekly/bi-weekly
  rent), because flat fees amortize differently per bucket.
- A channel manager / PMS is involved, because the fee tier can change with
  the connection path (see evidence table).

**Do not use when**

- Only one channel is legally/operationally available — then the stack is a
  cost line, not a choice; still compute it, but do not present a comparison.
- The decision is really about demand/audience fit: fee stacks compare
  *cost*, not booking volume. The Furnished Finder scrape itself warns its
  flat-fee channel trades a "smaller, specialized audience" for predictability.

## Workflow

1. **Itemize every fee layer separately (never a blended %).** For each
   channel list: host commission %, guest service %, payment-processing %,
   cleaning fee (and who sets/collects it), flat subscription/listing fee,
   application/move-in fees, taxes collected by the platform vs remitted by
   the host, and payout timing. Sources per layer are in the evidence table;
   a layer with **insufficient data in source** (e.g. a cleaning-fee amount)
   stays a named blank to fill from the operator's own listings — never an
   invented number (proposal).
2. **Split host-net from guest-total.** Compute both: what the host keeps and
   what the guest pays. The guest fee is not the host's cost, but the
   Furnished Finder scrape argues it still matters: a higher guest fee raises
   the visible total and can discourage booking, citing Airbnb's note that
   hosts switching to a no-guest-fee (host-only) structure saw about a 17%
   increase in bookings on average (second-hand platform claim as cited
   there — attribute it, do not generalize it).
3. **Compute effective take rate by stay-length bucket (proposal formula).**
   `effective host take % = total host-side fees / booking subtotal`, and
   `guest markup % = guest-side fees / booking subtotal`, computed per bucket
   (e.g. 2–3 nights, 7 nights, 30+ nights, weekly-rent month). A flat cleaning
   fee is a fixed amount inside the bucket: it is a larger % of a 2-night
   subtotal than of a 30-night subtotal — that dilution is arithmetic, not a
   market claim. The scrapes establish that cleaning/service/pet fees are
   added to totals (PadSplit comparison) but give no cleaning amount:
   **insufficient data in source** for any specific cleaning %.
4. **Compare flat annual vs commission on break-even volume (proposal,
   illustrative arithmetic on scraped inputs).** Break-even gross =
   `flat annual fee / commission %`. Worked example from scraped inputs only:
   Vrbo's recently cited ~$699/year flat subscription vs its 5% + 3% = 8%
   per-booking model breaks even at $699 / 0.08 = **$8,737.50 of annual
   booking gross** — above that gross the flat fee is cheaper on fees alone,
   below it pay-per-booking is. Furnished Finder's about-$199/year flat
   listing (no per-booking commission, host keeps the rent) vs an 3%-host-fee
   channel breaks even near $199 / 0.03 ≈ $6,633 annual gross on host fees
   alone. **Caveat (from the same scrape):** these channels are not the same
   service bundle — Furnished Finder does not process payments or collect
   taxes and targets 30+ day stays, so the break-even compares fee math, not
   equivalent products. Present both numbers with that caveat attached.
5. **Adjust for connection path.** Recompute the stack if a PMS/channel
   manager touches the listing: the Furnished Finder scrape states Airbnb
   API/PMS-managed listings fall under the ~14–16% host-only fee instead of
   ~3%, and Vrbo charges 5% via its own checkout vs up to 10% via other
   channels (plus 3% processing, described as often waived through authorized
   PMS). A stack computed for direct hosting is wrong for PMS hosting.
6. **Add cash-flow timing as a stack layer.** Payout delay is a financing
   cost: the same scrape reports Airbnb generally paying within ~24 hours
   after check-in and Vrbo roughly one business day after check-in, with a
   possible 30-day delay on a new host's first Vrbo booking. Proposal: note
   days-to-cash per channel beside the % stack; do not convert it to a % price
   without the operator's cost of capital.
7. **Decide per duration bucket, not globally (proposal).** Typical output
   shape: short nightly stays → commission channel with the widest demand;
   long/mid-term stays → flat annual or weekly-rent model amortizes best;
   state the guest-total the traveler sees in each bucket, because step 2's
   conversion effect can outweigh a lower host %. Re-run steps 3–5 whenever a
   channel changes a fee tier; vendor-blog figures are dated (see limits).
8. **Add the app-to-web channel shift as a stack variant (proposal).** For
   app subscriptions, a second channel stack exists beside the store stack:
   in-app paywall → tap → web purchase link → merchant-of-record web checkout
   (Paddle via RevenueCat Web, per the app-to-web guide) → redirect back into
   the app → entitlements granted. Itemize it like any channel in step 1
   (guide-stated limits included: one product per purchase in that flow,
   single-accent overlay customization) and compare totals per step 3 — with
   the fee layers filled from *your* quotes, never from marketing claims.
   Attributed claims, not inputs: Paddle's web monetization kit page claims
   web-monetization fee savings "can grow net proceeds by 15–20%" and the
   RevenueCat+Paddle transcript claims unified web+app revenue in the
   RevenueCat dashboard (iOS/Android/web) with Paddle tax compliance,
   chargeback protection, and global payments — both vendor claims; this
   protocol asserts **no fee savings beyond what the texts state**. Proposal
   artifact: side-by-side stacks (store channel vs web channel) per
   subscription cohort, with approval/domain/setup lead time as a named
   non-fee cost line (the guide requires production domain approval).

## Evidence table

| Source | Claim (as scraped) | Limit |
|---|---|---|
| `furnishedfinder-airbnb-vs-vrbo` (Furnished Finder blog, Jan 8 2026) | Airbnb standard host fee 3% of booking subtotal + guest ~14% service fee; host-only ~14–16% for certain listings (hotels, API-based property managers). Vrbo: 5% rental + 3% payment processing (8% total) per booking, or flat annual recently ~$699/year; PMS 5% via Vrbo checkout / up to 10% via other channels. Furnished Finder: about $199/year flat listing, no booking commission, no payment processing/tax collection by the platform. Airbnb-noted ~17% booking increase after switching to no-guest-fee structure. Payouts ~24h (Airbnb) / ~1 business day (Vrbo) after check-in. | Competitor's own comparison blog; figures hedged ("about", "recently", "~") and dated. The 17% figure is Airbnb's note as cited by Furnished Finder. Fee tiers vary by listing/host type per the same scrape — never quote one % as universal. |
| `padsplit-compare` (PadSplit blog, Jul 20 2026) | Airbnb/Vrbo totals climb once service, cleaning, pet fees and seasonal pricing are added, especially on longer stays. PadSplit: typically 40–50% less than a traditional apartment (PadSplit, 2023, as cited), weekly/bi-weekly rent with utilities often included, $19 application fee (refunded if not approved), host-set move-in fee usually around $100, average move-in cost $258 (Mar 2026), average member saving $317/month (as stated). | Vendor blog about its own product; savings/% figures are PadSplit-sourced claims. No cleaning-fee amount is given — do not invent one. Extended-stay $1,500–$4,000/month range is cited there to Welcome Suites (2026). |
| `avail-renting-vs-vrbo-vs-airbnb` (Avail article, Feb 2022) | General framing: vacation-rental hosts face platform fees/taxes and damage/turnover downsides vs steadier long-lease income; Airbnb hosts "can bring in $924 on average per month" per Priceonomics as cited there. | Oldest source in the corpus (2022); the $924 figure is a second-hand citation. Use for framing only, never for current fees. |
| `keycafe-history` (Keycafe blog, Feb/Aug 2026) | Professionalization/regulation raised fixed compliance costs (registration, guest reporting, tax filing, record retention) that "favour operators with systems". | History/compliance essay; contains no channel fee percentages. Supports only the "fixed compliance cost exists" layer of a stack. |
| Pricing Bible §3.2 + §3.8 (1one.shop guide) | Layered-stack method: Etsy example itemizes listing $0.20, transaction 6.5% of price+shipping, processing 3% + $0.25, regulatory 0.25%, combined typical 11.25% + $0.45 (23.25–26.25% + $0.45 with offsite ads) as guide claims; §3.8 e-commerce stack ranges (product 35–45%, platform 8–15%, ads 15–35% etc. as guide claims). | Vendor-published guide (2025). Method example for itemizing fees only — Part 3 physical-goods chapters are bibliography references in this toolkit (taxonomy v3), not skills, and Etsy %s are not rental-channel facts. |
| Pricing Bible §1.2 (same guide) | Processor-fee layer for every stack: 2025 table claim 2.7–3.5% + $0.30 (2020: 2.5–2.9% + $0.30), "fees have not declined" as guide claim. | Dated guide table; verify with your actual processor before entering any % in a stack. |
| RevenueCat docs — Paddle app-to-web guide (vendor doc) | Flow: in-app paywall → web purchase link (browser) → Paddle Billing checkout → redirect to app (custom URL scheme) → premium entitlements granted. Stated limits: one product per purchase (quantity>1 reflected as single purchase), overlay single accent color; production domain approval required. | Vendor setup guide. Supports the step-8 channel shape and its stated limits only; fees/terms from your own Paddle/RevenueCat quotes. |
| Paddle video SSjhJ3JcmZY (transcript via yt-dlp auto-captions) | RevenueCat+Paddle integration claim: unify web and app revenue across iOS/Android/web inside the RevenueCat dashboard, no code required (as announced); Paddle retains tax compliance, chargeback protection, global payments infrastructure for the web channel. | Explainer/announcement transcript, attributed to Paddle; auto-caption artifacts possible. Marketing announcement — no fee figures stated, none asserted here. |
| Paddle web monetization kit page (vendor marketing) | Landing page + paywall + web checkout template; pricing flexibility claim (limited-time sales/bundles beyond App Store); net-proceeds claim: "Fees saved through web monetization can grow net proceeds by 15–20%". | Vendor marketing page. The 15–20% is Paddle's claim about net-proceeds growth, **not a fee rate** — do not enter it in any stack; run step 8 on your own quotes. |

## Worked pattern / counterexample (from the scrapes)

**Pattern — break-even between flat and commission (illustrative).** Using
only the scraped Vrbo inputs (~$699/year flat vs 8% per booking), a host with
$6,000 annual Vrbo gross pays about $480 in per-booking fees — commission
wins. At $15,000 annual gross the per-booking model costs about $1,200 —
the $699 flat wins on fees by ~$501. The crossover ($8,737.50) is the
decision variable, and it moves the moment the connection path changes the
% (step 5). All amounts here are arithmetic on the attributed inputs, labeled
illustrative (proposal method).

**Counterexample — comparing nightly rates.** The PadSplit scrape's central
warning: Airbnb/Vrbo listings "often look reasonably priced" until service,
cleaning, pet fees and seasonal pricing are added, "especially for longer
stays" — while PadSplit is priced weekly with utilities often included. And
the Furnished Finder counterexample in the other direction: its ~$199/year
flat fee is cheapest on a fee-only axis but buys no payments, no tax
collection, and a 30+-day audience. A fee stack that ignores guest-total and
service-bundle differences will pick the wrong channel confidently.

## Anti-patterns

- **Nightly-rate comparison**: comparing base nightly prices while ignoring
  guest service %, cleaning, and payment fees in the total.
- **Invisible guest fee**: treating the guest-paid % as "not my problem"
  while it raises the visible total competitors undercut (step 2).
- **One take rate for all durations**: quoting a single effective % when a
  flat fee's % collapses as stay length grows.
- **PMS-blind stack**: using direct-host fees (~3%) for software-managed
  listings that the scrape places in the ~14–16% host-only tier.
- **Bundle-blind break-even**: comparing a flat listing fee (no payments/tax
  handling) against a full-service commission as if the bundles were equal.
- **Invented cleaning fee**: assigning a cleaning %/amount the scrapes do not
  contain instead of marking insufficient data and measuring it live.
- **Marketing-savings stack**: entering a vendor's net-proceeds claim
  (e.g. kit-page 15–20%) as if it were a channel fee rate in the stack
  (step 8).

## Cross-references

- `price-features-not-capacity-tiers` — sibling (core decision): channels already unbundle
  (per-booking vs flat annual); per-event pricing inside your own product
  should reuse the same total-price honesty.
- `price-by-outcome-not-seats` — sibling (core decision): a per-booking/per-resolution channel
  fee is an outcome-metered price; apply its counting/audit discipline before
  accepting the meter.
- `price-with-market-data-apis` — sibling (market inputs): ADR/occupancy inputs for setting
  the nightly rate that the fee stack then multiplies (Smart Rates, comps).
- `price-across-borders-and-currencies` — sibling (operations): FX spread + processor conversion layers (Bible §6.4) join this stack for cross-border channels.
- `measure-subscription-pricing-health` — sibling (operations): channel fees eating subscription margin surface there as gross-margin/NRR range breaks.
- Upstream (extends, does not replace): `pricing-strategist`
  (`toolkits/revenue-growth-toolkit/skills/pricing-strategist/`) — its model
  picker frames subscription vs usage vs value choices, and its Van Westendorp
  range prices the guest-total ceiling. Its scripts are documented-pending
  there — do not reimplement or claim them.
