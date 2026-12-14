# Skill `apply-pricing-psychology-ethically` — protocol SSOT

Apply pricing psychology (anchoring, decoy effect, charm pricing, framing,
loss aversion — Pricing Bible Part 4) **with honesty guardrails**: fundamentals
fixed first,
every presentation claim true and verifiable, no dark-pattern deception.
Grounding: Pricing Bible (1one.shop) Part 4 — vendor-published guide and
taxonomy scaffold, not authority; its studies, lift ranges, and worked
examples are its claims, attributed below ("Bible cites…" where second-hand)
or dropped, with examples as illustrative appendix material (unverifiable
here) and ranges preferred over point numbers.

> Evidence discipline + ethics gate: a technique whose honest version cannot
> be run (fake anchor, unavailable decoy, hidden auto-bill) is not run at
> all. That gate is a **proposal** rule of this skill, stricter than the
> source technique descriptions.

## Purpose

Presentation-layer pricing decisions: the order prices are seen in, the
option set compared, the terminal digits, the gain/loss frame, and
loss-timing — applied only after the underlying price is correctly derived
from cost floor and value ceiling.

## When / when not

**Use when**

- Floor/ceiling/positioning already exist (`anchor-pricing-on-cost-value-competition` +
  upstream `pricing-strategist`, see `references/upstream-pricing-strategist.md`)
  and the remaining question is presentation.
- Tying between two honest presentations of the same true price.

**Do not use when (hard gates)**

- The product is mispriced at the fundamentals level. Bible Part 4 guardrail
  (its words in substance): the five principles "cannot rescue a fundamentally
  mispriced product. Fix the foundational pricing (cost-plus floor,
  value-based ceiling) before applying psychology techniques."
- The only available version requires deception: a "was" price never charged,
  a decoy nobody can buy, a deadline that is not real, renewal terms hidden
  until after payment. Proposal: stop at an honest presentation or none.
- The purchase involves regulated disclosure duties the presentation would
  obscure (proposal: route to compliance review; this skill is not legal
  advice).

## Workflow

1. **Verify fundamentals first (gate).** Confirm floor, ceiling, and chosen
   positioning via `anchor-pricing-on-cost-value-competition` + upstream. Proposal output line: "floor $X
   (cost-plus), ceiling $Y (value-based), positioning Z — psychology below
   presents a price inside that range; it does not set it."
2. **Anchoring — present a credible high anchor first.** Bible (§4.1):
   first-seen price reorients perception; applications it lists: a real
   regular price then discounted, a premium tier above the purchased tier,
   or a competitor price invited for comparison. Proposal ethics check: the
   anchor must be a real, currently/past-actually-offered price for a real
   offer; the premium tier must be purchasable. Worked shape in §4.1 (Bible
   example): leading a consultation with the $6,800 premium package vs the
   $3,200 essential shifted the signed tier — attributed example, not a
   promised lift.
3. **Decoy effect — only as a real, dominated, purchasable option.**
   Bible (§4.2): a third asymmetrically-dominated option shifts preference
   to the target; its classic cited case is The Economist ($59 web-only /
   $125 print-only / $125 print+web; 68%→84% choosing the bundle as the
   Bible presents it). Proposal ethics + source-tension check: upstream
   `pricing-strategist`'s packaging designer flags a "decoy tier" as an
   anti-pattern, and the Bible presents decoy construction as a technique —
   reconcile explicitly in your deliverable: a real option some customers
   genuinely prefer is tier design; a fake/unavailable option existing only
   to be rejected is the upstream anti-pattern and fails this skill's gate.
   Never ship the second kind.
4. **Charm vs round pricing by point and positioning.** Bible (§4.3) table
   (guide claims): under $100 commodity → charm ($9.99) with typical-lift
   claims in its table; $100–$1,000 → weaker charm effect; $1,000–$10,000
   premium consumer → round signals quality; $10,000+ B2B and $50,000+
   enterprise → always round, charm signals insecurity (guide's wording).
   Its cited Schindler & Kibarian study (prices ending 9, 24% higher average
   sales in that test) is attributed *as cited by the Bible*, not re-verified
   here. Proposal: choose by tier/positioning, then A/B on your own funnel
   before generalizing any lift figure.
5. **Framing — match frame to motivation, keep both sides true.** Bible
   (§4.4): loss frame for problem-avoidance offers ("you are losing $X"),
   gain frame for benefit-seeking offers; its worked example 12 (tax
   preparer, Bible-reported A/B 22% gain-frame vs 34% loss-frame conversion)
   is attributed as the guide's example. Proposal ethics check: both frames
   must state the same true arithmetic; never inflate the loss avoided.
6. **Loss aversion — structure timing honestly.** Bible (§4.5) techniques:
   free trial with upfront payment/auto-bill, money-back guarantee,
   limited-time offer, loss-framed value prop, deposit on custom work —
   with its table of typical lifts (guide claims). Proposal guardrails that
   bind this skill: trial-to-paid mechanics require conspicuous renewal
   price/date and a working cancel path *before* payment info is taken;
   deadlines must be real and honored; guarantees must be redeemable as
   described. A mechanic that only works because the customer did not notice
   fails the gate in "When not".
7. **Measure your own lift, attribute the rest.** The Bible claims collective
   lifts (Part 4: 5–15% each in its summary; 5–25% in its intro — quote the
   range as its claim, noting both appear). Proposal: run a controlled
   test on the one presentation change at a time; report your measured delta
   separately from any Bible figure.

## Evidence table

| Source | Claim (as scraped) | Limit |
|---|---|---|
| Pricing Bible Part 4 intro + §4.1 | Five principles (anchoring, decoy, charm, framing, loss aversion); anchoring mechanism and tier/lead-order applications; guardrail: cannot rescue a mispriced product, fix floor/ceiling first. Kahneman–Tversky wheel demonstration as presented there. | Vendor-published guide summarizing behavioral research; demonstrations are presented, not re-run in this corpus. |
| Pricing Bible §4.2 | Decoy effect mechanism (Huber/Payne/Puto as cited there); Economist $59/$125/$125 case with 68%→84% shift and 43% revenue lift as the Bible presents it; SaaS decoy worked example 11 ($28→$33.50 avg revenue/sign-up). | Guide-presented case figures. Tension with upstream `pricing-strategist` packaging anti-pattern ("decoy tier") — see step 3 reconciliation. |
| Pricing Bible §4.3 | Charm table by price point (charm under $100, round for premium/B2B/enterprise as guide claims); Schindler & Kibarian ending-in-9 study as cited (24% higher average sales in that test). | Study result attributed as cited by the Bible; not independently verified in this corpus. |
| Pricing Bible §4.4–4.5 | Framing by motivation; worked example 12 A/B figures as the Bible's example; loss-aversion technique table with typical-lift claims (trial auto-bill 40–60% trial-to-paid etc. as guide claims). | Guide claims/examples. Auto-bill/urgency mechanics as described there require this skill's proposal consent guardrails (step 6) before ethical use. |
| Upstream `pricing-strategist` (local skill) | Packaging designer anti-pattern detection includes decoy tier, feature dump, no upgrade trigger. | Documented-pending scripts upstream; the anti-pattern *definition* is the cross-reference, reconciled in step 3. |

## Worked pattern / counterexample (from the scrapes)

**Worked pattern (honest anchoring, Bible §4.1 presentation — illustrative
appendix example, unverifiable here).** Packages
Essential $3,200 / Signature $4,800 / Premium $6,800 (10h, album, second
shooter, engagement session): leading with Premium makes Signature read as
the moderate choice in the guide's example (it claims a 50% revenue lift per
engagement for lead order alone). Proposal-safe version: all three packages
real and purchasable, presented premium-first, price set by floor/ceiling —
the anchor does presentation work only.

**Counterexample (gate failures).** (a) A $1,200 "was" anchor for a $400
offer nobody ever sold at $1,200 — fails step 2's reality check. (b) A decoy
tier that cannot be purchased — fails step 3/upstream anti-pattern. (c)
Charm pricing a $75,000 enterprise contract at $74,999 — the Bible's own
table says round signals confidence there; charm signals insecurity (guide
claim). (d) Any of the five techniques applied to a below-floor price —
fails the Part 4 fundamentals guardrail.

## Anti-patterns

- **Fundamentals-last psychology**: presentation tricks on a mispriced offer.
- **Fake anchors/decoys/deadlines**: prices, options, or scarcity that do not
  exist.
- **Hidden continuity**: auto-bill without conspicuous renewal/cancel terms.
- **Inflated loss frame**: avoided-loss arithmetic you cannot document.
- **Charm on premium/enterprise**: discount-store signal on a quality-priced
  offer (per Bible table).
- **Lift borrowing**: quoting Bible lift ranges as your expected result
  instead of measuring your own funnel (step 7).

## Cross-references

- `anchor-pricing-on-cost-value-competition` — sibling (core decision): the
  floor/ceiling/perceived-value inputs this skill's gate (step 1) requires.
- `price-features-not-capacity-tiers` — sibling (core decision): tier architecture
  where anchoring/decoy presentation lives; its anti-pattern checklist
  (feature dump, decoy tier, capacity gate) applies before presentation.
- `review-and-raise-prices-annually` — sibling (operations): raise communications use
  honest framing (routine adjustment) without loss-pressure theatrics.
- `measure-subscription-pricing-health` — sibling (operations): loss-aversion mechanics
  (trials, guarantees) are monitored for churn/refund effects there.
- Upstream (extends, does not replace): `pricing-strategist` packaging
  designer (decoy-tier anti-pattern reconciled in step 3). Scripts
  documented-pending there — do not reimplement or claim them.
