# Upstream cross-reference — `pricing-strategist`

This file is the single cross-reference from `pricing-strategies-toolkit` to the
upstream skill it extends. It is not a skill (no shim under `skills/`) and it
builds nothing.

## What upstream covers

Upstream owner: `toolkits/revenue-growth-toolkit/skills/pricing-strategist/`
(read 2026-12-13; this toolkit extends it, it does not replace it).

- **Model picker** — scores subscription / usage / value / freemium / hybrid by
  fit for the offer. This is the methodology/model choice step: cost-plus is a
  floor input, value-based is a ceiling input, competitive positioning is a
  sanity check. None of that picker logic is reimplemented here.
- **Willingness-to-pay (WTP) analyzer** — Van Westendorp PSM on survey data,
  emitting a Range of Acceptable Prices. Emissions are ranges, never single
  numbers (the human owns the final price).
- **Packaging designer** — Good/Better/Best tier design with anti-pattern
  detection (decoy tier, feature dump, no upgrade trigger).
- **Canon cited upstream:** Skok, Tunguz, Ramanujam (*Monetizing Innovation*),
  van Westendorp (1976), ProfitWell.

## Scripts: documented surface only

Upstream lists three scripts as its documented surface —
`scripts/pricing_model_picker.py`, `scripts/wtp_analyzer.py`, and
`scripts/packaging_designer.py` — and marks them pending implementation with an
explicit "do not fake them" note. **This toolkit does not claim, vendor, or
reimplement them.** Protocols here that say "upstream" mean: route the decision
to that skill and use its recorded outputs (model + range + packaging verdict)
as inputs.

## How sibling protocols route here (proposal routing)

- Need a model choice or a WTP range before pricing an event/outcome/tier →
  upstream model picker / WTP analyzer; feed the result into
  `anchor-pricing-on-cost-value-competition`, `price-by-outcome-not-seats`, or
  `price-features-not-capacity-tiers` as an input, not a re-derivation.
- Need tier shapes judged (decoy/feature-dump/upgrade-trigger) → upstream
  packaging designer; `price-features-not-capacity-tiers` supplies the
  per-event definitions it packages.

## Reconciliation note (taxonomy v2 → v3 → v5)

The v2 taxonomy carried a local `choose-pricing-methodology` skill + protocol.
Taxonomy v3 deleted both as redundant with the upstream model picker above and
replaced them with this single cross-reference — the only structural change
from v2 that stands. Taxonomy v5 then reverted the v3 skill renames per user
ruling (v2 names restored exactly; this file stays). The deleted name appears
only in this note; no final skill, protocol, catalog entry, or spec
requirement uses it. Bible Part 2's six methodologies (cost-plus, value-based,
competitive, penetration, skim, dynamic) remain useful condition checklists —
when a protocol here needs one (e.g. the value-based ceiling in
`price-by-outcome-not-seats`), it cites the Bible section as a guide claim and
routes the actual model/WTP decision upstream.
