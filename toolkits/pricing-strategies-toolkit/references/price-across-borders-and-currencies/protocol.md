# Skill `price-across-borders-and-currencies` — protocol SSOT

Price across borders and currencies: absorb FX cost in USD at low volume or
price locally with a buffer at higher volume, and register for VAT/GST where
the guide-cited thresholds are crossed. Grounding: Pricing Bible (1one.shop)
§6.4 — vendor-published guide and taxonomy scaffold, not authority;
thresholds, rates, and costs below are its claims, attributed (ranges
preferred), and **must be re-verified against current law** before acting.

> This protocol is pricing-mechanism design, **not tax or legal advice**
> (proposal disclaimer): VAT/GST registration, rates, and thresholds change;
> confirm per jurisdiction with a tax professional or the authority itself.

## Purpose

Decide, per foreign market: the currency the customer sees, who absorbs
conversion cost, whether a buffer is built in, and at what volume VAT/GST
registration/remittance obligations trigger — so a USD price list does not
silently become a margin leak or an unregistered-tax problem abroad.

## When / when not

**Use when**

- Customers pay from other jurisdictions (especially digital/subscription
  sales, where the Bible's threshold examples apply) and prices are currently
  USD-only by default.
- FX/processor conversion costs are being absorbed invisibly in margin.
- International volume is growing toward a registration threshold.

**Do not use when**

- Sales are purely domestic (single currency, single tax regime) — domestic
  VAT/sales-tax handling still applies locally, but this cross-border
  mechanism does not.
- The question is a specific tax filing position — that is professional tax
  advice, not a pricing protocol (see disclaimer above).

## Workflow

1. **Map jurisdictions and sale type (proposal).** List where buyers are,
   digital vs physical, B2B vs B2C — the Bible's threshold table is framed
   for digital services (its notes column), so record sale type per market
   before applying any threshold.
2. **Cost the FX layer explicitly (Bible §6.4 claims).** Currency conversion
   introduces 1–3% cost from the mid-market/processor spread, *plus* an
   additional 1–2.5% currency conversion fee charged by most processors (both
   guide claims — note the body lists both layers; the taxonomy headline
   "FX conversion cost 1–3%" is the spread layer). Proposal: pull your
   processor's actual FX terms into the fee stack
   (`analyze-channel-fee-stacks`) — a blended "about 2%" guess hides the
   second layer.
3. **Check VAT/GST registration exposure per market (Bible §6.4 table,
   guide claims — verify current):** EU member states typically €10,000
   cross-border digital-services threshold (rates 19–27% by state; One Stop
   Shop simplifies reporting per the table); United Kingdom £90,000 (20%,
   separate from EU OSS post-Brexit per table); Australia A$75,000 (10% GST,
   imported digital services); Canada C$30,000 for digital services (5% GST
   + provincial, Quebec 9.975% QST in table); Japan ¥10 million (10%,
   reduced 8% food rate noted); United States no federal VAT, state sales
   tax varies (table cites South Dakota v. Wayfair (2018)). Proposal: track
   rolling sales per jurisdiction against the *verified current* threshold;
   approaching a threshold triggers a registration decision long before
   crossing it (registration lead time), not after.
4. **Choose the currency mechanism by volume (Bible §6.4 decision rule).**
   Low-volume international sales: absorb conversion cost, price in USD
   (guide recommendation). Higher-volume: price in the customer's local
   currency with a 2–3% buffer built in, register where required, and use a
   multi-currency-capable processor (guide examples: Stripe, PayPal, Wise
   Business — tool mentions only; verify current features/fees). Proposal
   decision artifact: per market — mechanism chosen, absorbed cost % from
   step 2, buffer %, registration status, threshold headroom.
5. **Localize the price level, not just the currency (Bible claim).** The
   guide states the same product commands different prices across markets
   reflecting purchasing power, competitive context, and cultural norms. Proposal:
   research each market's competitive range/WTP (`anchor-pricing-on-cost-value-competition` +
   `price-with-market-data-apis` for market data) instead of converting the
   USD price at spot FX and calling it localized.
6. **Consider a Merchant-of-Record route as a mechanism variant (proposal,
   grounded in scrape overlap).** The WebProp scrape states its payments run
   through Dodo Payments as Merchant of Record handling payment, taxes, and
   invoice, with VAT (IVA) calculated from billing address and shown before
   payment (prices before tax). Proposal analysis: an MoR shifts registration/
   remittance operations to the MoR for a fee layer — compare that fee against
   steps 2–4 costs (FX + own registration/compliance) per market before
   choosing direct registration. Do not assume MoR coverage/terms beyond
   what a vendor contract states.
7. **Re-verify on a schedule (proposal).** Thresholds and rates in a 2025
   guide age quickly; re-check step 3's table against official sources at
   least at each annual review (`review-and-raise-prices-annually`), and
   whenever a market's volume approaches its threshold.

## Evidence table

| Source | Claim (as scraped) | Limit |
|---|---|---|
| Pricing Bible §6.4 | FX spread cost 1–3% plus processor conversion fee 1–2.5% (both guide claims); VAT/GST table: EU €10,000 cross-border digital (19–27%, OSS), UK £90,000 (20%), AU A$75,000 (10%), CA C$30,000 digital (5% GST + provincial, QC QST 9.975%), Japan ¥10M (10%, 8% reduced food), US no federal VAT/state varies (Wayfair cited); low-volume absorb-in-USD vs higher-volume local-currency +2–3% buffer decision rule; multi-currency processor examples Stripe/PayPal/Wise Business. | Vendor-published 2025 guide — **every threshold/rate must be re-verified against current official sources** before acting. Examples are the guide's, not endorsements. |
| `webprop-pricing` scrape (overlap) | Dodo Payments as Merchant of Record: handles payment, taxes, invoice; VAT/IVA worked out from billing address, added to published price and shown before payment; published prices before tax. | One vendor's (WebProp, Costa Rica) description of its MoR arrangement on its launch pricing page. MoR scope/fees are contract-specific — insufficient data in source for general MoR terms. |
| `furnishedfinder-airbnb-vs-vrbo` scrape (overlap) | Platform tax collection is jurisdiction-by-jurisdiction (collected only where the platform has an agreement/obligation; hosts remit the rest) — the same patchwork logic applies to any cross-border seller. | Competitor blog, US lodging context (Jan 2026). Supports the "verify per jurisdiction" discipline only. |

## Worked pattern / counterexample (from the scrapes)

**Worked pattern (mechanism by volume, Bible §6.4 rule).** A subscription
with scattered low-volume EU sales: price USD, absorb the 1–3% spread (+ any
processor conversion fee from step 2), track EU cross-border digital sales
against the guide-cited €10,000 threshold. The same business at substantial
EU volume: price in EUR with a 2–3% buffer, register (OSS route per guide
table) — mechanism switch triggered by volume, not by FX volatility alone.
Figures are the Bible's claims; the artifact shape is the proposal.

**Counterexample (silent absorption at scale).** Keeping USD pricing and
absorbing conversion at high volume while never registering past a threshold:
the absorbed % now scales with revenue, and the unregistered VAT exposure
compounds — the two failure modes steps 2–4 exist to make visible. (Proposal
analytical counterexample built on the Bible's cost/threshold claims;
in-source cost/registration facts are attributed above.)

## Anti-patterns

- **Invisible FX leak**: absorbing spread + processor conversion fees without
  entering them in the fee stack/margin.
- **Threshold surprise**: discovering a VAT/GST registration duty after
  crossing it (or after a processor/MoR flags it).
- **Spot-FX localization**: converting the USD list price mechanically and
  calling it market pricing, ignoring local purchasing power/competition.
- **Buffer by superstition**: adding 2–3% (or any %) without the step-2 cost
  count, or keeping the buffer after switching to local-currency pricing
  that already removed the spread.
- **Tax-exclusive shock**: cross-border checkout totals that surprise buyers
  with taxes never shown pre-payment (contrast the WebProp/Dodo scrape's
  shown-before-payment pattern).
- **Guide-as-law**: acting on a 2025 guide's thresholds without current
  official verification.

## Cross-references

- `analyze-channel-fee-stacks` — sibling (market inputs): FX/processor layers join
  the channel fee stack; MoR fees compare there as another stack layer.
- `review-and-raise-prices-annually` — sibling (operations): annual re-verification of
  thresholds/rates and raise notices into foreign markets (step 7).
- `price-with-market-data-apis` — sibling (market inputs): per-market price levels
  (step 5) fed by bought market data.
- `measure-subscription-pricing-health` — sibling (operations): international cohorts
  measured separately (FX-absorbed margin, per-market churn) instead of
  blended into domestic ranges.
- Upstream (extends, does not replace): `pricing-strategist` — WTP/model
  ranges per market remain its upstream role; scripts documented-pending
  there — do not reimplement or claim them.
