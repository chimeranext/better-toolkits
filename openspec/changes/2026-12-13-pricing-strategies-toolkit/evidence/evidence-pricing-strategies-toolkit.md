# Evidence — pricing-strategies-toolkit implementer worker

Worktree: `/home/kvttvrsis/Documentos/GitHub/chimeranext/better-toolkits/.agents/worktrees/pricing-strategies-toolkit`
(branch `pricing-strategies-toolkit`, base main). **No commit, no push, no PR.
No subagents dispatched. No repository files edited outside this worktree**
(inline scratch only; validation logs in worktree root — see below).

## Taxonomy evolution (v1 → v2 → v3 → v4 → v5)

Original contract: 4 flat skills. Taxonomy v2 expanded to 10 (Pricing Bible).
Taxonomy v3 cut the flat list to 9 (deleting the methodology picker as
redundant with upstream `pricing-strategist`), renamed five skills, imposed
the Bible evidence rule (scaffold, not authority; attributed statistics;
appendix-only case studies; ranges over points), and added Paddle/ProfitWell
primaries plus High Alpha/a16z corroboration. Taxonomy v4 mapped RevenueCat/
Paddle starter sources and five yt-dlp-transcript Paddle videos into five
existing protocols (no new skills). Taxonomy v5 (user ruling) then **reverted
the v3 renames**: the v2 names below are restored exactly and the only
structural change from v2 that stands is the methodology-picker deletion,
replaced by `references/upstream-pricing-strategist.md`. Final state = flat 9
with restored names; v3 evidence rule and v4 mappings stand.

## Files created

Toolkit (`toolkits/pricing-strategies-toolkit/`):

- `package.json` — v0.1.0, private, skills catalog = **9 final skills**
  (alphabetical restored list; validated by catalog check).
- `.claude-plugin/plugin.json` — v0.1.0, BSL-1.1, author/repo mirroring
  logistics/revenue-growth peer template; description updated to final 9.
- `README.md` — purpose (price the feature/outcome, not the seat),
  when/when-not, agent-surface note (RevenueCat CLI + Paddle agent-skills
  pattern), evidence-rule section, skills index grouped core decision
  (anchor/price) · market inputs (analyze/price-with) · operations
  (apply/measure/review/price-across) (index only; filesystem flat),
  relation to `pricing-strategist` (extends, not replaces; scripts
  documented-pending, not reimplemented/claimed), layout, sources pointer.
- 9 thin shims `skills/<name>/SKILL.md` (restored v2 names):
  `analyze-channel-fee-stacks`, `anchor-pricing-on-cost-value-competition`,
  `apply-pricing-psychology-ethically`, `measure-subscription-pricing-health`,
  `price-across-borders-and-currencies`, `price-by-outcome-not-seats`,
  `price-features-not-capacity-tiers`, `price-with-market-data-apis`,
  `review-and-raise-prices-annually` — frontmatter name + rich Use-when
  description with EN/ES triggers (incl. v4 triggers: hard paywall/freemium,
  app-to-web, marginal revenue/cost, PLG/SLG); body = protocol link +
  one-line scope.
- 9 protocols `references/<name>/protocol.md` — same restored names; shape
  Purpose · When/when not · Workflow · Evidence table (source — claim —
  limit) · Worked pattern/counterexample · Anti-patterns ·
  Cross-references (siblings + `pricing-strategist` upstream). Paddle
  primaries integrated in `measure-subscription-pricing-health` (definitions,
  Compass/caution, net-new decomposition, discounting-vs-LTV claim attributed
  to Paddle), `price-with-market-data-apis` (ProfitWell Metrics
  integration-first sourcing + latency; Billing≠Metrics contrast), and
  `price-by-outcome-not-seats` (value-metric framing; High Alpha correlation +
  a16z commentary). Taxonomy v4 mappings added: hard-paywall/freemium +
  starters → `price-features-not-capacity-tiers`; app-to-web channel shift →
  `analyze-channel-fee-stacks`; NRR + growth-rate videos →
  `measure-subscription-pricing-health`; marginal revenue/cost video →
  `anchor-pricing-on-cost-value-competition`; PLG+SLG video →
  `price-by-outcome-not-seats`.
- `references/upstream-pricing-strategist.md` — single upstream
  cross-reference (model picker subscription/usage/value/freemium/hybrid,
  Van Westendorp WTP, Good/Better/Best packaging; three scripts are upstream
  documented surface, not claimed/reimplemented; v2→v3→v5 reconciliation note).
  The deleted methodology-picker name appears only there (1 grep hit, allowed).
- `references/bibliography.md` — 20 scraped sources (slug, URL, supports,
  limits, incl. `apidocs.airdna.co` shell-only and Avail no-public-prices
  caveats); Pricing Bible scaffold section with the v3 evidence rule (Part 3
  = references only, Part 7 = appendix-only/unverifiable, Part 8 = mentions
  only, no calculators); 7 Paddle-layer URLs (P1–P7) with limits incl. the
  PaddleHQ agent-skills flat-pattern note (reference only, nothing copied);
  High Alpha 2025 + a16z Dec-2024 with correlation/commentary limits; 8
  RevenueCat/Paddle-starter URLs (V1–V8, mobile-web starter counted once) +
  5 Paddle video transcripts (Q1–Q5, yt-dlp auto-captions, attributed);
  YouTube titles-only caveat for six distinct further-reading titles;
  upstream `pricing-strategist` listed separately.

OpenSpec (`openspec/changes/2026-12-13-pricing-strategies-toolkit/`):

- `.openspec.yaml` (`schema: spec-driven`, `created: 2026-12-13`)
- `proposal.md`, `design.md`, `tasks.md` (14 tasks, **all `[x]`, 0 unchecked**)
- `specs/pricing-strategies/spec.md` — **10 requirements** (9 skills with
  restored names + evidence-discipline/safety-of-claims), each with scenarios.
  Methodology choice routes upstream via the cross-reference file.

Validation log:

- `validation-pricing-strategies-toolkit.log` (worktree root; gitignored via
  `*.log` — contents reproduced verbatim under Validation below).

This file: `evidence-pricing-strategies-toolkit.md` (worktree root).

## Files modified (registrations, append-only)

- `.claude-plugin/marketplace.json` — appended `pricing-strategies-toolkit`
  v0.1.0 entry (source `./toolkits/pricing-strategies-toolkit`, category
  `growth` reused from `revenue-growth-toolkit` peer, author/homepage/
  repository/license mirroring that peer); own description updated to final 9
  restored names.
- `apps/web/src/data/toolkits.json` — appended
  `{plugin: pricing-strategies-toolkit, dir: pricing-strategies-toolkit,
  version: 0.1.0, category: growth}` (manual append; `gen-toolkits.mjs` would
  have rewritten every peer version, violating append-only).
- `apps/web/src/lib/toolkits.ts` — appended EN/ES one-liner keyed by
  `pricing-strategies-toolkit`; own one-liner updated to final 9 restored names.

No other tracked files modified (`git status --short` shows only these three
`M` entries plus new untracked toolkit/OpenSpec/evidence/log paths and the
pre-existing subordinate contracts v1–v5).

## Validation results (exact)

Combined log `validation-pricing-strategies-toolkit.log` (stdout+stderr
combined to the log file, never discarded):

```
======================================================================
$ python3 scripts/ci/validate-skills.py toolkits/pricing-strategies-toolkit/skills
OK: 9 skills validated
[exit 0]
======================================================================
$ python3 scripts/ci/check-skills-catalog.py
skills catalog OK (20 units)
[exit 0]
======================================================================
$ python3 scripts/ci/marketplace_versioning.py sync
[exit 0]
======================================================================
$ openspec validate 2026-12-13-pricing-strategies-toolkit --strict
Change '2026-12-13-pricing-strategies-toolkit' is valid
[exit 0]
======================================================================
RESULT: PASS (4/4 commands exited 0)
```

Additional checks (not in log): all edited/new JSON files parse
(`marketplace.json`, `toolkits.json`, `package.json`, `plugin.json`);
9/9 shim frontmatter names match directories, protocol titles/links resolve;
spec requirement count = 10; tasks checked = 14, unchecked = 0; bibliography
rows 1–20, P1–P7, V1–V8, Q1–Q5 all present; `package.json` catalog = 9 final
skills; grep for the deleted methodology-picker name returns exactly 1 hit
(the upstream reconciliation note); grep for the five reverted v3 names
returns 0 hits in toolkit + OpenSpec + registrations.

## Evidence discipline applied (claims bounded by sources)

- All 20 original scrapes + Pricing Bible + all 7 Paddle-layer scrapes + all
  8 `pricing-sources2` files + all 5 cleaned video transcripts read
  (`pricing-strategist/SKILL.md` read fully; its scripts noted
  documented-pending there — not claimed/reimplemented here).
- Bible rule enforced in every protocol: statistics attributed ("Bible cites
  ProfitWell (now Paddle)…" for the §3.7 underpricing/annual-LTV/lift chain,
  12.7% point figure kept only as attributed citation, ranges preferred);
  Part 7 case studies and numbered worked examples labeled attributed
  illustrative appendix, unverifiable; blog/guide claims labeled claims.
- Paddle primaries used for definitions/mechanics only (MRR/MRR churn/LTV/CAC/
  Compass-caution/net-new; ProfitWell Metrics integration-first sourcing with
  ~1.5h latency note; value-metric framing). Paddle comparative claims
  (value-metric growth/churn, discounting-vs-LTV headline, web-kit 15–20%
  net-proceeds) attributed to Paddle and never entered as rates/targets.
  Paddle Billing API ≠ ProfitWell Metrics API stated explicitly; Paddle
  landing scrape treated as nav-shell (cited for nothing behavioral).
- High Alpha 2025 (100% vs 45% median growth) attributed as correlation;
  a16z Dec-2024 as commentary. No URLs/methods invented for either (none in
  the evidence base; web search was unavailable — HTTP 402 — during the v3
  phase, so the controller summary is the only source and is labeled as such).
- Taxonomy v4 bounds honored: RevenueCat playbooks cited as vendor docs with
  their own when-to-use conditions; app-to-web asserted only as the guides/
  transcript state it (no fee savings beyond the texts; kit 15–20% called out
  as a net-proceeds marketing claim, not a fee rate); both starters cited as
  reference implementations (mobile-web starter counted once); five videos
  marked "transcript via yt-dlp auto-captions; content attributed to Paddle"
  (NRR transcript contains auto-caption garble — formula paraphrased and
  cross-checked against ProfitWell definitions); growth-video 21%/28%
  public-SaaS figures attributed as Paddle's dated claim.
- Forward-looking designs labeled **proposal** throughout (per-event
  definitions/prices, outcome hybrid guards, break-even arithmetic on scraped
  inputs, contract-term checklists, paywall-pattern choices, motion-split
  contracting). Intercom Fin $0.99 / Zendesk $2 remain "as cited by Yucheng";
  WebProp numbers reproduced exactly incl. table exceptions.

## Uncertainties / limits encountered (stopping conditions: none triggered)

- **No stopping condition triggered**: no required scrape/transcript missing
  (20 + Bible + 7 Paddle + 8 sources2 + 5 video transcripts present), peer
  registration patterns found in all three registries, and no claim needed to
  exceed sources (gaps labeled "insufficient data in source" instead).
- **High Alpha / a16z have no local scrape, URL, or method in the corpus**
  (controller-gathered summaries only; web search unavailable). Bibliography
  and protocol state correlation/commentary limits and invent no URLs.
- **Pricing Bible has no source URL in its scrape header** (title/site only).
  None invented. **Bible §1.5 internal discrepancy** (prose 110–120% vs table
  110–130% cost-leadership) noted; protocols quote the table.
- **Shell-only scrapes cited for nothing**: `apidocs.airdna.co` (10 chars)
  and the Paddle ProfitWell-Metrics landing page (nav only). **Avail pages
  expose no public prices** in scraped text; no enterprise AirDNA price, no
  cleaning-fee amount, and no per-event market prices exist in the scrapes.
- **Decoy tension between sources** (Bible technique vs upstream packaging
  anti-pattern) reconciled explicitly in `apply-pricing-psychology-ethically`
  step 3 as a proposal rule (real purchasable option = tier design;
  fake/unavailable = anti-pattern).
- **Video transcripts are yt-dlp auto-captions** — wording artifacts possible
  (e.g. NRR transcript); all five videos attributed to Paddle as explainer
  content, never as measured benchmarks. The six older YouTube titles remain
  titles-only (no transcripts claimed) and are kept distinct from the five
  transcribed Paddle videos in the bibliography.
- **Validation log is gitignored** (`*.log`): exists in worktree root, will
  not appear in `git status`; full contents reproduced above.
- Scratch only: inline python/shell used for renames, checks, and validation;
  no repository file outside this worktree was edited.

## State

NOT committed, NOT pushed, no PR opened — per contract. Final flat 9 with
restored v2 names; ready for controller review, version-bump discipline, and
git handoff.
