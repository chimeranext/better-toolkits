# Design — pricing-strategies-toolkit

## D1 — Layout (9 flat skills, grouped index only)

```
toolkits/pricing-strategies-toolkit/
├── .claude-plugin/plugin.json          # v0.1.0, BSL-1.1 (mirrors logistics-toolkit template)
├── package.json                        # skills catalog: source chimeranext/better-toolkits, 9 skills
├── README.md                           # purpose, when/when-not, grouped index, upstream relation, evidence rule
├── skills/<name>/SKILL.md              # 9 thin shims: frontmatter (name, triggers EN/ES) + protocol link
└── references/
    ├── <name>/protocol.md              # 9 protocols (SSOTs)
    ├── upstream-pricing-strategist.md  # single upstream cross-reference (not a skill)
    └── bibliography.md                 # 20 scrapes + Bible scaffold + 7 Paddle URLs + High Alpha/a16z + titles-only YouTube + upstream
```

Filesystem is flat (one directory per skill, no family nesting — the same
pattern PaddleHQ's agent-skills repo uses, cited as external validation,
reference only). README groups the index only: core decision (anchor/price)
· market inputs (analyze/price-with) · operations (apply/measure/review/price-across).

Protocol shape (all 9): Purpose · When/when not · Workflow (numbered
decision steps) · Evidence table (source — claim — limit) · Worked
pattern/counterexample · Anti-patterns · Cross-references (siblings +
`pricing-strategist` upstream). Bible-grounded protocols carry a row per
Bible section plus scrape/Paddle rows where sources overlap.

## D2 — Skill map (taxonomy v5 final)

| # | Skill | Group | Grounding |
|---|---|---|---|
| 1 | `anchor-pricing-on-cost-value-competition` | Core decision | Bible §1.3/§1.4/§1.5 (+§1.2 overlap); upstream WTP cross-ref |
| 2 | `price-by-outcome-not-seats` | Core decision | OaaS/AaaS scrapes + Yucheng critique; Bible §2.2/§6.3; Paddle value-metric framing; High Alpha 2025 + a16z Dec-2024 (attributed, correlation/commentary) |
| 3 | `price-features-not-capacity-tiers` | Core decision | WebProp capacity counterexample + Avail catalogue; Bible §6.2 tiered architecture, §3.7 SaaS tiers |
| 4 | `analyze-channel-fee-stacks` | Market inputs | Airbnb/Vrbo/Furnished Finder/PadSplit scrapes; Bible §3.2/§3.8 stacks, §1.2 processor fees |
| 5 | `price-with-market-data-apis` | Market inputs | AirDNA token/endpoints/ingestion + Avail comps; Paddle/ProfitWell Metrics get-started (integration-first); Bible §2.3 competitive check, §6.5 AI ladder |
| 6 | `apply-pricing-psychology-ethically` | Operations | Bible Part 4 (lifts as attributed ranges); fundamentals-first gate; decoy reconciled vs upstream packaging anti-pattern |
| 7 | `measure-subscription-pricing-health` | Operations | Paddle/ProfitWell definitions (MRR, MRR churn, LTV, CAC, Compass, net-new) primary; Bible §6.3 + §3.7 bands as guide claims; ranges-not-numbers rule |
| 8 | `review-and-raise-prices-annually` | Operations | Bible Part 5 (§5.1–§5.5) |
| 9 | `price-across-borders-and-currencies` | Operations | Bible §6.4; WebProp/Dodo MoR overlap |

Methodology/model choice (picker/WTP/packaging) is upstream in
`pricing-strategist` — one cross-reference file, no local skill.

## D3 — Evidence discipline (safety of claims, taxonomy v3)

- Scrape claims cited by slug with limit column; vendor blogs never upgraded
  to market facts (Avail: no public prices in scraped text; `apidocs.airdna.co`:
  10-char shell-only, cited for nothing).
- Pricing Bible = taxonomy scaffold, not authority: every statistic
  attributed ("Bible cites ProfitWell…" for the §3.7 underpricing/lift chain)
  or dropped; anonymized case studies (Part 7) and numbered worked examples
  appear only as attributed illustrative appendix labeled unverifiable;
  ranges preferred over point numbers; blog claims labeled claims. Bible
  Part 3 industry chapters are references only; Part 8 tool lists mentions
  only — no skills, no calculators.
- Paddle primaries (Paddle acquired ProfitWell): metric definitions, Compass
  + caution metrics, net-new decomposition, ProfitWell Metrics API sourcing
  (integration-first, ~1.5h latency note) are primary; Paddle comparative and
  discounting-vs-LTV figures stay attributed Paddle claims. Paddle landing
  scrape is nav-shell (cited for nothing); Billing API ≠ Metrics API.
  PaddleHQ agent-skills repo cited for flat-pattern validation only, no
  content copied.
- High Alpha 2025 (median growth 100% vs 45% peers) = correlation, attributed;
  a16z Dec-2024 = commentary. Neither in local scrapes; no URLs invented.
- Design examples (per published listing / signed contract / collected rent /
  resolved maintenance; contract clauses; hybrid outcome guards) are labeled
  **proposals**, not market facts.
- YouTube references listed titles-only with the exact caveat; no transcripts
  claimed, no URLs/authors invented (Bible scrape likewise carries no source
  URL in its header — none invented).

## D4 — Registration (append-only, mirror revenue-growth-toolkit peer)

- `.claude-plugin/marketplace.json`: appended `pricing-strategies-toolkit`
  v0.1.0, source `./toolkits/pricing-strategies-toolkit`, category `growth`
  (reused existing value from `revenue-growth-toolkit`), author/homepage/
  repository/license mirroring the peer entry; own description updated to the
  final 9 skills in taxonomy v5 (v3 evidence rule stands).
- `apps/web/src/data/toolkits.json`: appended `{plugin, dir, version 0.1.0,
  category growth}` (manual append — running `gen-toolkits.mjs` would rewrite
  all peer versions, violating append-only).
- `apps/web/src/lib/toolkits.ts`: appended EN/ES one-liner keyed by
  `pricing-strategies-toolkit` dir; own one-liner updated to the final 9 in v3.

## D5 — Verification

- `python3 scripts/ci/validate-skills.py toolkits/pricing-strategies-toolkit/skills`
- `python3 scripts/ci/check-skills-catalog.py`
- `python3 scripts/ci/marketplace_versioning.py sync`
- `openspec validate 2026-12-13-pricing-strategies-toolkit --strict`
- Combined logs saved in worktree (`validation-pricing-strategies-toolkit.log`);
  stderr preserved in logs, never discarded. Evidence file
  `evidence-pricing-strategies-toolkit.md` in worktree root. No commit/push.
