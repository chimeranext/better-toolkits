# Tasks — pricing-strategies-toolkit

Change: `2026-12-13-pricing-strategies-toolkit` · Spec: `specs/pricing-strategies/spec.md`

## Phase A — Sources read

- [x] T1: Read all 20 scrapes in `/tmp/opencode/pricing-sources/` (+ `index.csv`) and `toolkits/revenue-growth-toolkit/skills/pricing-strategist/SKILL.md` fully
- [x] T2: Read a mature peer for registration/format patterns (`ux-research-toolkit`, `logistics-toolkit`, `revenue-growth-toolkit` + marketplace/web registries)
- [x] T3: Read taxonomy v2 addendum + Pricing Bible scrape (`/tmp/opencode/pricing-bible.txt`, Parts 1–6 sections used), taxonomy v3 addendum (evidence rule, Paddle sources) + all 7 scrapes in `/tmp/opencode/paddle-sources/`, taxonomy v4 addendum + all files in `/tmp/opencode/pricing-sources2/` and `/tmp/opencode/pricing-videos/`, then taxonomy v5 addendum (restore v2 names, keep only the methodology deletion)

## Phase B — Toolkit scaffold

- [x] T4: `package.json` (v0.1.0, BSL-1.1 template fields, catalog of 9 final skills) + `.claude-plugin/plugin.json`
- [x] T5: `README.md` — purpose, when/when-not, 9-skill grouped index (core decision / market inputs / operations), evidence-rule paragraph, relation to `pricing-strategist` + upstream cross-reference file, layout, sources pointer

## Phase C — Skills (9 shims + 9 protocols + 1 upstream cross-reference)

- [x] T6: Core-decision + market-input skills (`anchor-pricing-on-cost-value-competition`, `price-by-outcome-not-seats`, `price-features-not-capacity-tiers`, `analyze-channel-fee-stacks`, `price-with-market-data-apis`) — Bible scaffold grounding with attributed statistics, Paddle value-metric + ProfitWell Metrics sourcing in the primaries where assigned
- [x] T7: Operations skills (`apply-pricing-psychology-ethically`, `measure-subscription-pricing-health`, `review-and-raise-prices-annually`, `price-across-borders-and-currencies`) — Paddle/ProfitWell definitions, Compass/caution, net-new decomposition in measure; no local methodology skill (upstream cross-reference only)
- [x] T8: `references/upstream-pricing-strategist.md` (single cross-reference: model picker/WTP/packaging, documented-pending scripts not claimed) + `references/bibliography.md` — 20 scraped sources (URL + supports + limits, incl. `apidocs` shell-only and Avail no-public-prices caveats) + Pricing Bible scaffold section (evidence rule, Part 3/7/8 boundaries) + 7 Paddle URLs with limits + High Alpha/a16z corroboration with limits + YouTube titles-only caveat + upstream skill listed separately

## Phase D — OpenSpec + registration

- [x] T9: OpenSpec change materialized (`.openspec.yaml`, `proposal.md`, `design.md`, `tasks.md`, `specs/pricing-strategies/spec.md` — 9 skill requirements + evidence-discipline requirement, taxonomy v5)
- [x] T10: Append-only registrations in `.claude-plugin/marketplace.json`, `apps/web/src/data/toolkits.json`, `apps/web/src/lib/toolkits.ts` (category `growth`, mirroring `revenue-growth-toolkit`; own descriptions updated to final 9)

## Phase E — Verification (no commit/push)

- [x] T11: `validate-skills.py` scoped to the new toolkit skills passes (9 skills); combined log saved in worktree
- [x] T12: `check-skills-catalog.py` passes (9 skills listed); `marketplace_versioning.py sync` passes (0.1.0 both sides)
- [x] T13: `openspec validate 2026-12-13-pricing-strategies-toolkit --strict` passes
- [x] T14: `evidence-pricing-strategies-toolkit.md` rewritten in worktree root for the final taxonomy v5 state (files, exact validation results, uncertainties, v1→v2→v3→v5 evolution note incl. v4 sources); no commit/push, no subagents dispatched
