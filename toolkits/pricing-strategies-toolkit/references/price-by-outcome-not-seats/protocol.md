# Skill `price-by-outcome-not-seats` — protocol SSOT

Price the outcome, not the seat (OaaS / AaaS): define the contract outcome
metric **before** the price, prove the provider unit economics, and settle
measurement/trust (who defines and audits the outcome) before charging for it.

> Evidence discipline: every market figure below is attributed to its scraped
> source with its limit. Vendor-blog claims are claims, not market facts.
> Every forward-looking design recommendation is labeled **proposal**.

## Purpose

Decide whether a product should be priced per outcome (per resolution, per
qualified lead, per moved business metric) instead of per seat / per
subscription, and — only if the failure gates pass — specify the outcome
contract: metric, counting rule, audit, provider unit economics, and bill
predictability guards.

**Pricing Bible grounding (taxonomy v3).** Bible §2.2 (value-based pricing)
supplies the ceiling logic this skill operationalizes as a contract: price
from the customer's measurable benefit (NPV of benefit over its timeframe;
the Bible claims setting price at 10–25% of that NPV, producer capturing that
share), with its three requirements — quantifiable benefit, documented
defensible calculation, and the discipline to charge it. Bible §6.3
(subscription metrics: MRR, ACV, LTV:CAC ≥3:1 target, NRR, gross margin —
all guide claims, detailed in `measure-subscription-pricing-health`)
supplies the counterweight: moving from predictable subscription revenue to
per-outcome variable revenue must be judged against those health ranges, not
adopted on narrative. Both Bible figures are that guide's claims, attributed
in the evidence table; the contract steps below remain proposals for your
deal. Evidence rule for this protocol: the Bible is a taxonomy scaffold, not
authority — its statistics are written as attributed claims or dropped, and
its worked examples are illustrative appendix material (unverifiable here),
never market measurements.

**Paddle grounding (primary).** Paddle's pricing-strategy resource supplies
the value-metric framing this skill operationalizes: your value metric is
essentially what you charge for (its examples: per seat, per 1,000 visits,
per CPA, per GB, per transaction); Paddle argues getting the value metric
right matters more than the exact opening number ("if you get everything
else wrong in pricing, but you get your value metric right, you'll do ok" —
Paddle's claim, attributed). Its pure-vs-proxy test maps directly onto steps
1–3 below: a pure value metric must be measurable *and* trusted/agreed by
the customer (its example: charging on churn recovered, where both sides
agree on the measurement); where no pure metric exists, find a proxy
(Paddle suggests listing 5–10 candidates and checking preference with
customers/prospects) and name it a proxy. Paddle's comparative growth/churn
claims for value-metric firms are vendor claims — see the evidence table;
High Alpha/a16z corroboration is added after step 8 with its correlation
limit.

## When / when not

**Use when**

- The buyer cares about a countable result, not tool access (e.g. support
  resolutions, qualified leads, claims processed — the example outcome lists in
  the Expoders and Slashify scrapes).
- The process is high-volume and rule-based enough that "correct" can be
  defined in writing (Chainweb's five-question test, below).
- The provider, not the buyer's staff, executes the work (provider-managed
  execution is the Expoders/Xamun framing of the model).

**Do not use when (failure gates)**

- **Unmeasurable outcome**: no mutually agreed definition of "counted" exists.
- **Provider cannot control the inputs**: the metric moves mainly on customer
  behavior, data quality, or market conditions the provider does not run.
- **Tiny volume**: too few events to amortize build, instrumentation, and audit
  cost (Chainweb: low-frequency, high-complexity work does not justify an
  agent/outcome build).
- The work is judgment, relationship, creative output, or a regulated final
  decision that a human must own (Chainweb's "what SaaS does better" list).
- The outcome definition would be self-judged by the party charging for it with
  no audit path (see trust step 3).

## Workflow

1. **Name the contract outcome metric before any price (proposal pattern).**
   Write one specific metric with a current baseline, a target number, and a
   time window — agreed before build or price. Source pattern: Xamun's OaaS
   contract commits to "a defined business metric … a specific number with a
   current baseline and a target — agreed before any code is written." Not
   "improve productivity." Paddle's equivalent test: the metric must be one
   both sides can measure and agree on (its churn-recovered example); if only
   a proxy is measurable, list candidate proxies, check preference with the
   buyer, and contract the proxy *as* a proxy (Paddle's HubSpot/contacts
   example is its illustration, attributed in the evidence table). If the
   parties cannot write this sentence, outcome pricing fails gate 1: stop at
   a seat/usage model (use the upstream `pricing-strategist` model picker).
2. **Define the counting rule in writing.** What event counts, what never
   counts, and the exact evidence record per counted event (proposal: a
   per-event ledger the buyer can sample). Explicitly forbid proxy counts that
   the critique source attacks: "user did not follow up" counted as resolved,
   silence counted as success (Yucheng, "Who Defines 'Resolution'?").
3. **Separate who defines/audits from who charges.** The Yucheng critique's
   core trust point: "the entity defining the outcome is the same one charging
   for it. Referee and player are the same." Proposal mitigations to specify
   in the contract: buyer-side sampling of counted events, a dispute window,
   an agreed audit mechanism, and a liability rule for wrong outcomes —
   Yucheng names "mutually agreed standards for what counts as a good outcome,
   audit mechanisms that prevent sellers from self-judging results, liability
   frameworks … and pricing structures that keep costs predictable (caps,
   tiered pricing, base + revenue share)" as the missing trust infrastructure.
4. **Audit provider control over inputs.** List every input the metric depends
   on and mark who controls it (provider / buyer / third party / market).
   Proposal rule: if buyer- or market-controlled inputs dominate, price a
   hybrid (base fee for the controlled part + outcome component only for the
   provider-controlled part) or do not price by outcome. Xamun's framing is
   that the provider carries outcome risk only where it manages execution;
   Expoders likewise lists "provider manages execution" vs SaaS "customer
   manages execution" as the model difference (both vendor blogs — treat as
   model definitions, not evidence that any given deal is controllable).
5. **Build provider unit economics per attempt, not per success (proposal).**
   Cost per counted outcome = (build + run + compute + human exception
   handling + audit/dispute cost) / counted outcomes, where the denominator
   uses *attempts that reach a billable decision*, including failures and
   escalations the provider still pays to process. Charge price must cover
   that full cost at the expected — and at the pessimistic — volume. Source
   claims to treat as attributed vendor assertions, not facts: Xamun argues
   AI economics change the math "when AI handles 95%+ of the build"; Chainweb
   prices AaaS as "build cost, then per task or per month of running" and
   claims marginal task cost approaches zero. Neither scrape supplies a
   reusable cost table — **insufficient data in source** for any specific
   margin; compute from the operator's own costs (proposal).
6. **Check adverse selection.** If the system can take only easy cases and
   escalate hard ones, the buyer pays twice (outcome fee + human team for the
   hard residue) — the "AI cherry-picks easy cases" critique in Yucheng.
   Proposal guard: define the case mix denominator, price escalated cases,
   or require a resolution-rate floor across all eligible cases, not only
   accepted ones.
7. **Make the bill predictable before signing.** Yucheng's "CFO nightmare"
   point: a per-outcome bill scales with the buyer's own failure volume (the
   article's hypothetical: 50K resolutions one month, 200K the next). The
   article presents that spike as an illustrative scenario, not a measured
   case. Proposal guards drawn from the same source's trust list: caps,
   tiered outcome pricing, or base + revenue-share hybrid. Revisit step 1 if
   the buyer will not accept any variability — then outcome pricing is the
   wrong model for that buyer.
8. **Decide and hand off.** Outcomes: (a) pure outcome price, (b) hybrid
   base + outcome, (c) usage price, or (d) seat/subscription. This skill owns
   steps 1–7; the model-choice scoring, willingness-to-pay range, and tier
   packaging around the decision are upstream in `pricing-strategist`
   (model picker / Van Westendorp WTP / packaging designer). Never emit a
   single outcome price as fact — emit the metric, the counting rule, the
   unit-economics floor, and a proposal range (proposal).

**Growth-motion context (Paddle PLG+SLG video, attributed).** Paddle's
explainer presents running product-led (PLG) and sales-led (SLG) motions side
by side in one billing stack — PLG users learn value in-product before sales
engagement (its claims: faster sales cycles, less education needed), sales
then cross-sells/upsells from that foundation including multi-user upgrades
to enterprise plans (its claims: higher revenue per customer); its demo
($500/mo self-serve standard plan upgraded by a salesperson to a $1,000/mo
enterprise plan ×10 seats, card-on-file switched to invoicing) is a product
illustration, not market data. Proposal use here: when an outcome-priced
offer also sells self-serve, contract the motion split explicitly (which
events are self-serve-metered vs sales-assisted) so the outcome counting
rule (steps 2–3) is never silently different per motion; consolidate both
ledgers in one place or the audit path in step 3 cannot be sampled cleanly.

**Market-direction corroboration (attributed, correlation only).** Two
independent signals point the same direction as Paddle's value-metric claim,
neither proves causation for your offer: High Alpha's 2025 benchmarks (as
gathered by the controller for this toolkit) report usage/outcome-pricing
growers at median growth 100% vs 45% for subscription peers — a correlation
across its benchmark sample, attributed as such, with sample/method not in
this corpus; and a16z's Dec-2024 newsletter commentary on outcome-based
pricing independently treats outcome (not seat) as the emerging AI-pricing
unit — commentary, no figures taken from it here. Paddle itself claims
value-metric companies typically grow at double the rate with half the churn
and 2x expansion revenue vs flat-fee/feature-tier peers (Paddle claim,
attributed). Proposal use: all three justify *testing* an outcome metric
against steps 1–7; none justifies adopting outcome pricing without them.

## Evidence table

| Source | Claim (as scraped) | Limit |
|---|---|---|
| `xamun-oaas` (Xamun blog) | OaaS contract = defined business metric with baseline+target agreed before code, instrumentation from day 1, weekly outcome governance owned by provider. | Vendor positioning blog for AI-transformation sales; the "AI handles 95%+ of the build" unit-economics claim is an assertion with no cost data in the scrape. |
| `expoders-oaas` (Expoders blog) | Outcome pricing examples: leads generated, claims processed, tickets resolved, conversions; lists "defining success metrics", data transparency, and "pricing complexity" as challenges. | Vendor blog; examples are illustrative, no prices or measured results. |
| `slashify-oaas` (Slashify blog) | OaaS = pay for measurable outcomes (qualified leads, conversion, cost reduction) instead of access; challenges listed: higher initial investment, dependence on quality data, skilled teams. | Vendor blog (custom-development agency); no pricing amounts, no measured outcomes. |
| `chainweb-aaas-vs-saas` (Chainweb blog) | AaaS priced "per task or per outcome" / build-then-run; five-question candidate test incl. ">50 times/week", writable rules, measurable definition of correct; low-frequency/high-complexity work should stay SaaS. | Vendor blog. "Marginal cost approaches zero" and volume thresholds are the author's framework, not measured market data. |
| `yucheng-oaas` (Yucheng Liu, Feb 2026) | Critique: who defines "resolution" (referee=player), cherry-picking easy cases, determinism-vs-flexibility paradox, "impossible triangle" (predictable revenue / outcome pricing / high margins — pick two); Intercom Fin $0.99/resolution and Zendesk $2/automated resolution **as cited there**. | Single-author critique. The $0.99/$2 figures and resolution-rate claims are cited by that article, not independently verified in this corpus. The 50K→200K bill spike is the article's hypothetical. |
| Paddle — pricing strategy resource (`paddle.com/resources/pricing-strategy`) | Value metric = what you charge for (per seat / per 1,000 visits / per CPA / per GB / per transaction…); get the value metric right above the exact opening number; pure metric needs measurement both sides trust/agree (example: churn recovered; % of tax credits saved), else use a named proxy found via 5–10 candidates checked with customers (example: HubSpot contacts); stop seat-pricing where a seat gives no unique experience (its AE/CRM-seat argument). Comparative claims attributed to Paddle: value-metric firms typically grow ~2x with ~half the churn and 2x expansion revenue vs flat-fee peers. | Vendor resource/guide. Comparative growth/churn figures are Paddle's claims, not independently verified in this corpus; examples (Netflix/Salesforce/Dollar Shave Club, Retain, HubSpot) are its illustrations. Supports steps 1–3 framing only. |
| Paddle video m3P0jJ8T1-Q — PLG+SLG explainer (transcript via yt-dlp auto-captions) | PLG+SLG side-by-side in Paddle Billing: faster cycles and cross-sell/upsell/revenue-per-customer claims attributed to Paddle; consolidated customer/subscription data, reporting and cash-flow-predictability claims as presented; demo upgrade $500/mo → $1,000/mo×10 via invoice (product illustration). | Explainer/demo content attributed to Paddle; auto-caption transcript. Claims are the video's — no outcome-pricing efficacy asserted from it; supports the motion-split contract point only. |
| High Alpha 2025 benchmarks (controller-gathered) | Usage/outcome-pricing growers: median growth 100% vs 45% subscription peers, as summarized for this toolkit. | **Correlation, not causation.** No local scrape in this corpus; sample/method not in evidence base. Attribute every use; never present as proof outcome pricing causes growth. |
| a16z newsletter, Dec 2024 (controller-gathered) | Independent commentary treating outcome-based pricing as the emerging AI/software pricing unit. | Newsletter commentary, no local scrape; no figure cited from it. Corroboration of direction only. |
| Pricing Bible §2.2 (1one.shop guide) | Value-based formula: measurable benefit → NPV over timeframe → price at 10–25% of NPV (guide claim); three requirements (quantifiable benefit, documented method, charging discipline). | Vendor-published guide (scaffold, not authority). The 10–25% capture share and worked examples (consultant NPV, photographer proxy) are its claims/hypotheticals — illustrative appendix material, unverifiable here, not market rates. |
| Pricing Bible §6.3 (same guide) | Subscription health metrics as the predictability counterweight: MRR, ACV, LTV = ARPU × gross margin × (1/churn), LTV:CAC ≥3:1 target, NRR ≥100% healthy, SaaS gross margin 70–85% (all guide claims). | Guide claims detailed in `measure-subscription-pricing-health`; verify against your cohorts before using as targets. |

## Worked pattern / counterexample (from the scrapes)

**Pattern (cited pricing examples).** Yucheng reports Intercom Fin charging
$0.99/resolution and Zendesk $2 per automated resolution, with Sierra charging
per successful conversation cited in the same passage. Use these only as
"*as cited in `yucheng-oaas`*": they show two real deployments chose a
per-resolution unit instead of seats — they do not establish a market price
for your outcome. The same article supplies the counterweight in the same
scrape: Fin's claimed resolution rate is questioned ("user didn't follow up =
resolved?"), easy password-reset cases are automatable by an FAQ, and hard
cases escalate to humans the buyer still pays for.

**Counterexample (contract shape).** Xamun's three commitments (metric with
baseline+target before code; instrumentation from day 1; weekly governance
where the provider surfaces why the metric is not moving) are the positive
contract pattern to copy as a **proposal** checklist. A contract missing all
three — price per "outcome" with no baseline, no day-1 instrumentation, and
annual reporting — is exactly the self-judged billing the critique warns
against.

## Anti-patterns

- **Self-refereed outcome**: seller defines, counts, and charges for the
  outcome with no buyer audit path (Yucheng).
- **Silence-as-success**: no follow-up / no subject field counts as resolved.
- **Cherry-pick billing**: easy cases billed per outcome, hard cases escalated
  unpaid-for-by-seller while the buyer keeps the full human cost.
- **Uncapped failure tax**: bill grows automatically when the buyer's product
  creates more failures; no cap, tier, or base hybrid.
- **Outcome label on RPA**: fixed workflow billed per unit while marketed as
  adaptive outcome delivery (Yucheng: "automation billed per unit").
- **Uncontrollable metric ownership**: provider charges for a metric moved
  mostly by buyer inputs or market seasonality.
- **Tiny-volume outcome deal**: instrumentation/audit cost exceeds any
  plausible outcome revenue at the client's volume.
- **Seat meter without seat value**: per-seat charging where seats give no
  unique experience and only add login-sharing/friction (Paddle's litmus,
  attributed claim — test against your own usage data).
- **Unagreed proxy**: a proxy metric contracted as if it were the pure
  outcome, with no buyer preference check (Paddle proxy method, step 1).

## Cross-references

- `price-features-not-capacity-tiers` — sibling (core decision): when per-outcome fails but
  per-event still works, price the discrete feature/event instead of the seat.
- `analyze-channel-fee-stacks` — sibling (market inputs): fee-stack arithmetic when a channel
  or platform already charges per booking/outcome and you must compare totals.
- `price-with-market-data-apis` — sibling (market inputs): when the outcome metric needs
  external market data to count or price.
- Upstream `pricing-strategist` (`references/upstream-pricing-strategist.md`): model-picker/WTP decisions; Bible §2.2 value-based conditions (quantifiable benefit, documented NPV method) gate this skill's step 1 as a guide-claim checklist.
- `measure-subscription-pricing-health` — sibling (operations): Bible §6.3 ranges (LTV:CAC, NRR, margin) judge whether leaving predictable subscription revenue for outcome revenue is healthy.
- Upstream (extends, does not replace): `pricing-strategist`
  (`toolkits/revenue-growth-toolkit/skills/pricing-strategist/`) — model picker,
  Van Westendorp willingness-to-pay range, Good/Better/Best packaging. Its
  canon (Skok / Tunguz / Ramanujam / van Westendorp / ProfitWell) is upstream;
  its scripts are documented-pending there — do not reimplement or claim them.
