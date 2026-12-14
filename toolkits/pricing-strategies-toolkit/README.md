# pricing-strategies-toolkit

Price the feature or the outcome, not the seat.

Ten flat skills for pricing decisions — anchor the price on cost, value,
and competition, price the outcome or the feature/event, analyze the market
inputs (channel fee stacks, bought market data), and run the operations
(honest presentation psychology, subscription health, the annual
review-and-raise). Every market figure is attributed to its scraped source,
to Paddle/ProfitWell primary pages, or to the Pricing Bible section that
claims it; every recommendation for your product is labeled a **proposal**.

## Purpose

Most pricing failures in the evidence base share one shape: the billable unit
is capacity the buyer may not use (seats, properties, expiring credits —
see the WebProp counterexample in `price-features-not-capacity-tiers`), while
the valued thing is a feature event or an outcome. This toolkit prices the
event/outcome where that is honest, diagnoses cost/value/competition and
willingness-to-pay where it is not yet priced, and keeps bill predictability,
measurement trust, and channel totals visible throughout.

## When / when not

**Use this toolkit when**

- A price, tier, discount, raise, or channel choice needs a defensible
  derivation (floor, ceiling, competitive check) instead of a copied number.
- Seats/quotas are being paid for but features/events are what gets used.
- A channel/platform fee stack (host %, guest %, cleaning, flat annual)
  decides where to list.
- A price must be fed by external market data, sold across borders, or
  reviewed annually.

**Do not use this toolkit when**

- You need the upstream model-picker scoring, willingness-to-pay survey
  analysis, or Good/Better/Best packaging engine itself — that is
  `pricing-strategist` (see below); this toolkit feeds and extends it.
- You need a calculator built. None is built here (Bible Part 8 tool lists
  are mentions only; upstream scripts are documented-pending).
- You need tax/legal advice. Cross-border thresholds are pricing-mechanism
  inputs to re-verify with officials/professionals, not legal positions.

## Agent surface

Prefer agent-operable CLIs/APIs in every workflow here (house rule, now with
named examples): RevenueCat's CLI is built "for agents and humans" (its
engineering blog, Dec 2026 — flags over pickers, errors over guesses, marked
human handoff steps), and Paddle's agent-skills repo ships one skill
directory per task. When a protocol's tooling step offers a dashboard-only
path, look for the CLI/API path first and note the handoff step explicitly.

## Evidence rule (taxonomy v3, names restored by v5)

The Pricing Bible (1one.shop) is a **taxonomy scaffold, not authority**:
every statistic from it (ProfitWell underpricing %, +1% → revenue lift,
psychology lift ranges, macro tables) is written attributed ("Bible cites
ProfitWell…" where the chain runs that way) or dropped; its anonymized case
studies and worked examples appear only as attributed illustrative appendix
material, labeled unverifiable. Ranges are preferred over point numbers, and
blog claims are labeled claims. Primary definitions/mechanics for
subscription metrics and metrics-API sourcing come from Paddle/ProfitWell
(Paddle acquired ProfitWell); High Alpha 2025 and a16z (Dec-2024) are
attributed corroboration with correlation limits. Full table:
`references/bibliography.md`.

## Skills index (10, grouped for reading — filesystem stays flat)

Grouping is an index only (taxonomy v5 final names): **core decision**
(anchor / price) · **market inputs** (analyze / price-with) · **operations**
(apply / measure / review / price-across). All nine live flat under `skills/<name>/` with protocols
under `references/<name>/protocol.md` — the same flat pattern validated
externally by PaddleHQ's agent-skills repo (each skill its own directory
with `SKILL.md`, mirrored per provider; reference only, no content copied).

### Core decision — anchor / price

| Skill (`skills/<name>/`) | Verb | When |
|---|---|---|
| `anchor-pricing-on-cost-value-competition` | anchor | Price feels wrong but the missing dimension is unknown: four-dimensions diagnostic (each estimated independently; >50% spread per Bible §1.3 = uncaptured value), value theory, Pricing Triangle positioning; marginal revenue vs marginal cost (Paddle video) as cost-floor evidence. |
| `price-by-outcome-not-seats` | price | Charging per outcome (OaaS/AaaS; Paddle value-metric framing) instead of per seat: contract metric before price, provider unit economics, who defines/audits the outcome (Yucheng trust critique; High Alpha/a16z corroboration attributed with limits; PLG+SLG motions as growth context, Paddle video attributed). |
| `price-features-not-capacity-tiers` | price | "Póngale precio al feature": unbundle capacity tiers into priced features/events (per published listing, signed contract, collected rent, resolved maintenance — proposal examples), judged against Bible §6.2 meaningful-differentiation criterion; hard-paywall vs freemium entitlement patterns (RevenueCat playbooks) and Paddle starters as web-paywall references. |

### Market inputs — analyze / price-with

| Skill | Verb | When |
|---|---|---|
| `analyze-channel-fee-stacks` | analyze | Total price across channels/durations: host + guest + cleaning/payment/subscription layers, effective take rate by stay length, flat-annual vs commission break-even (Airbnb/Vrbo/Furnished Finder/PadSplit evidence); app-to-web channel shift (RevenueCat+Paddle guide/transcript, attributed — no fee savings asserted beyond the texts). |
| `price-with-market-data-apis` | price | Buying market data into pricing: token-gated enterprise APIs (AirDNA model — endpoints at purchase, ingestion team required), ProfitWell Metrics integrations-first sourcing (Paddle), Smart Rates/comps, build-vs-buy, data cost per priced unit. |

### Forensics — follow / verify

| Skill | Verb | When |
|---|---|---|
| `follow-the-money` | follow | Trace who pays whom and who subsidizes: actor inventory, trifactorial split with subsidy as negative price, segment re-check, flow diagram with V-level per arrow, absence evidence by corpus/grep, full arithmetic + case ledger. |

### Operations — apply / measure / review / price-across

| Skill | Verb | When |
|---|---|---|
| `apply-pricing-psychology-ethically` | apply | Anchoring, decoy, charm, framing, loss aversion (Bible Part 4, lifts as attributed guide claims) — only after fundamentals are fixed, no dark-pattern deception. |
| `measure-subscription-pricing-health` | measure | MRR/MRR churn/LTV/CAC/ARPU (Paddle/ProfitWell definitions), Compass Metric + caution metric, net-new MRR decomposition, ACV/NRR/margin bands (Bible §6.3/§3.7 as guide claims), annual-vs-monthly tradeoffs, NRR/growth-rate explainers (Paddle videos, transcripts via yt-dlp auto-captions) — emitted as ranges, never single numbers. |
| `review-and-raise-prices-annually` | review | The annual audit (Bible §5.1 pattern), noticed raises, five-category discount discipline, contract terms, negotiation ladder. |
| `price-across-borders-and-currencies` | price | FX conversion cost layers, VAT/GST thresholds (EU/UK/AU/CA/Japan as in Bible §6.4 — re-verify current law), USD-absorb vs local-currency + buffer decision. |

## Relation to `pricing-strategist` (extends, not replaces)

`pricing-strategist`
(`toolkits/revenue-growth-toolkit/skills/pricing-strategist/`) remains the
upstream skill: model picker (subscription/usage/value/freemium/hybrid),
Van Westendorp willingness-to-pay range, and Good/Better/Best packaging
designer, on its canon (Skok / Tunguz / Ramanujam / van Westendorp /
ProfitWell). Its three scripts are its documented surface, marked pending
implementation there — this toolkit does not claim, vendor, or reimplement
them. The single cross-reference from here is
[`references/upstream-pricing-strategist.md`](references/upstream-pricing-strategist.md)
(what upstream covers, script surface, routing rules). Where this toolkit's
protocols say "upstream", they mean that skill.

## Layout

```
toolkits/pricing-strategies-toolkit/
├── .claude-plugin/plugin.json        # plugin identity (v0.1.0)
├── package.json                      # agent-agnostic skills catalog (9 skills)
├── README.md                         # this file
├── skills/<name>/SKILL.md            # 9 thin shims (frontmatter + protocol link)
└── references/
    ├── <name>/protocol.md            # 9 protocols (SSOTs)
    ├── upstream-pricing-strategist.md # single upstream cross-reference (not a skill)
    └── bibliography.md               # evidence base: 20 scrapes + Bible scaffold + 7 Paddle + corroboration + RevenueCat/starters/videos + limits
```

Each `SKILL.md` is a thin shim: frontmatter with triggers (EN/ES) plus a link
to its protocol. Protocols share one shape: Purpose · When/when not ·
Workflow (numbered decision steps) · Evidence table (source — claim — limit) ·
Worked pattern/counterexample · Anti-patterns · Cross-references.

## Sources

Evidence base (see `references/bibliography.md` for the full table with URLs
and limits):

- **20 local scrapes** (2026-12-13, Scrapling) in `/tmp/opencode/pricing-sources/`
  — WebProp capacity-tier pricing (counterexample), Furnished Finder /
  PadSplit channel fee stacks, Avail unbundled landlord capabilities (no
  public prices in scraped text), AirDNA enterprise API mechanics
  (`apidocs.airdna.co` scrape is shell-only), and the OaaS/AaaS claim set
  plus the Yucheng trust critique.
- **Pricing Bible** (1one.shop, `/tmp/opencode/pricing-bible.txt`) — taxonomy
  scaffold for Parts 1, 4, 5 and §2.2/§2.3/§3.2/§3.7/§3.8/§6.2–§6.5, not
  authority (evidence rule above). Part 3 industry chapters
  (photography/food/tutoring/freelance/physical goods), Part 7 case studies
  (appendix only, unverifiable), and Part 8 calculator lists are references/
  mentions only — never skills or built calculators.
- **Paddle / ProfitWell primaries** (`/tmp/opencode/paddle-sources/`, 7 URLs)
  — metric definitions, Compass/caution metrics, net-new decomposition,
  discounting-vs-LTV claim (attributed to Paddle), ProfitWell Metrics API
  get-started sourcing, Paddle pricing-strategy value-metric framing, plus
  the PaddleHQ agent-skills repo as flat-pattern validation (reference
  only). Full limits in the bibliography.
- **Independent corroboration** (controller-gathered): High Alpha 2025
  benchmarks (usage/outcome growers median growth 100% vs 45% subscription
  peers — correlation, attributed) and a16z Dec-2024 outcome-based pricing
  newsletter. Both with limits in the bibliography.
- **RevenueCat + Paddle starters + videos** (`/tmp/opencode/pricing-sources2/`,
  `/tmp/opencode/pricing-videos/`, taxonomy v4) — RevenueCat hard-paywall and
  freemium playbooks (vendor docs: entitlement gating patterns), RevenueCat
  CLI blog (agent-operable CLI pattern), paid-iOS-to-subscriptions migration
  lessons, Paddle app-to-web guide + web monetization kit, two Paddle GitHub
  starters (mobile web payments, Next.js — reference implementations), and
  five Paddle explainer videos as **yt-dlp auto-caption transcripts**
  (content attributed to Paddle). No new skills; mapped into five protocols.
  Full URLs/limits in the bibliography.
- **Upstream local skill** `pricing-strategist` (canon above) — cross-referenced
  via `references/upstream-pricing-strategist.md`, not duplicated.
- YouTube references are **titles only** (no transcripts claimed) — listed in
  the bibliography under that exact caveat.

OpenSpec change: `openspec/changes/2026-12-13-pricing-strategies-toolkit/`
(one requirement per skill + an evidence-discipline requirement).
