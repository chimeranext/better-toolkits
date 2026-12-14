# Proposal — pricing-strategies-toolkit

**Change:** `2026-12-13-pricing-strategies-toolkit`
**Domain:** `toolkit:pricing-strategies`
**Status:** Proposed (implemented in this worktree; no commit/push by design)

## What

Create a NEW toolkit `toolkits/pricing-strategies-toolkit/` with **9 flat
skills** (taxonomy v5 final names; v3 evidence rule + v4 sources), each a thin `skills/<name>/SKILL.md` shim plus
`references/<name>/protocol.md`:

1. `anchor-pricing-on-cost-value-competition` — core decision: four-dimensions diagnostic + Pricing Triangle
2. `price-by-outcome-not-seats` — core decision: outcome-based pricing (OaaS/AaaS)
3. `price-features-not-capacity-tiers` — core decision: price the feature/event, not capacity
4. `analyze-channel-fee-stacks` — market inputs: total-price / take-rate analysis across channels
5. `price-with-market-data-apis` — market inputs: buying market data (token APIs, integrations, Smart Rates/comps) into pricing
6. `apply-pricing-psychology-ethically` — operations: anchoring/decoy/charm/framing/loss aversion, fundamentals-first
7. `measure-subscription-pricing-health` — operations: MRR/MRR churn/LTV/CAC/Compass/net-new ranges (Paddle primary)
8. `review-and-raise-prices-annually` — operations: annual audit, raises, discount + contract discipline
9. `price-across-borders-and-currencies` — operations: FX cost, VAT/GST thresholds, USD-absorb vs local + buffer

Methodology/model choice itself is NOT a local skill in v3: it lives upstream
in `pricing-strategist` (model picker, Van Westendorp WTP, packaging),
covered by the single cross-reference
`references/upstream-pricing-strategist.md`. This toolkit **extends** that
skill; it does not replace it, reimplement or claim its documented-pending
scripts.

## Why

- Capacity-tier pricing (WebProp scrape) charges for seats/properties/credits
  while features stay identical across tiers; buyers value events and
  outcomes, so this toolkit prices those units honestly where countable.
- Outcome pricing (OaaS/AaaS scrapes, Paddle value-metric framing) needs
  contract metrics, provider unit economics, and measurement trust (Yucheng
  critique) before it is chargeable.
- Channel choice is a total-price problem (host + guest + cleaning + flat
  fees; Airbnb/Vrbo/Furnished Finder/PadSplit evidence), and pricing decisions
  increasingly need bought market data (AirDNA token/endpoint/ingestion model;
  ProfitWell Metrics integration-first sourcing via Paddle).
- Taxonomy v3 keeps the Pricing Bible as a scaffold (not authority) under an
  explicit evidence rule — attributed statistics, appendix-only case studies,
  ranges over point numbers — with Paddle/ProfitWell primaries for metric
  definitions/mechanics and High Alpha/a16z as attributed corroboration.

## What Changes

- New `toolkits/pricing-strategies-toolkit/` (package.json catalog = 9
  skills, plugin.json v0.1.0 BSL-1.1, README, 9 shims, 9 protocols,
  `references/upstream-pricing-strategist.md`, `references/bibliography.md`).
- Bibliography: the 20 scraped sources (2026-12-13) with URL + supports +
  limits, plus the Pricing Bible as a separately-counted scaffold source
  (Part 3 industry chapters references only, Part 7 case studies
  appendix-only/unverifiable, Part 8 tool lists mentions only — no
  calculators built), the 7 Paddle/ProfitWell URLs with limits, and High
  Alpha 2025 + a16z Dec-2024 with correlation/commentary limits.
- Registrations (append-only, own entry descriptions updated to final 9):
  `.claude-plugin/marketplace.json`, `apps/web/src/data/toolkits.json`,
  `apps/web/src/lib/toolkits.ts` (category `growth`, mirroring
  `revenue-growth-toolkit`).
- OpenSpec: `specs/pricing-strategies/spec.md` — one requirement per skill
  (9) + one evidence-discipline/safety-of-claims requirement.

## Non-goals

- No reimplementation of `pricing-strategist` scripts (documented-pending
  upstream).
- No local methodology-picker skill (redundant with upstream — see the
  upstream cross-reference file).
- No per-industry skills for Bible Part 3 (photography/food/tutoring/
  freelance/physical-goods Etsy) — bibliography references only.
- No calculators built (Bible Part 8 lists are mentions only).
- No commit/push/PR from the implementing worker (controller owns git).

## Success criteria

- 9 shims validate (`validate-skills.py` scoped), catalog check clean (9 in
  `package.json`), marketplace ↔ plugin.json versions sync at 0.1.0.
- `openspec validate 2026-12-13-pricing-strategies-toolkit --strict` passes.
- No v2-only skill name remains in `skills/`/`references/` except the single
  reconciliation note in `references/upstream-pricing-strategist.md`.
- Every figure attributed (scrape slug, Paddle page, or Bible section with
  "Bible cites…" chain where second-hand) with limits; every forward-looking
  recommendation labeled proposal.
