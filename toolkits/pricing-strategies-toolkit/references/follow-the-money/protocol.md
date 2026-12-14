# follow-the-money — protocol (SSOT)

## Purpose

Reverse-engineer the money mechanism of a product, platform, or venture from
observable evidence. The output answers, with numbers and provenance: **who
pays whom, how much, when, for what, and who absorbs any gap (subsidy).** A
claim without a source and a verification level is not a finding.

This is forensic analysis (observed mechanism), not pricing design. Route
model choice to `pricing-strategist` and price/anchor decisions to the other
skills in this toolkit.

## Inputs (minimum)

- Subject: product/app/company and the actor set to trace.
- Evidence corpus (at least one real source): public pages, app/API artifacts,
  store listings, filings, scraped price lists, device-observable behavior.
- Constraint: never accept, store, or publish credentials, tokens, private
  emails, or sensitive IDs; redact derived public artifacts.

## Verification levels (mandatory on every claim)

Tag every money-flow claim and every arrow in the diagram with exactly one
level. Never report a higher level than the evidence supports.

| Level | Meaning | Typical evidence |
|---|---|---|
| V0 | written, not checked | a page/text exists but was not fetched in this run |
| V1 | structure checked | fetched/scraped; amount/term present in source text |
| V2 | sample/repro checked | computed from two+ independent V1 sources; arithmetic re-derived |
| V3 | verified live | observed on the real system (API response / device / receipt) and read back |

"Subsidy inferred" is not V3. Label it **inferred** and show the arithmetic that
forces the inference.

## The 6-step protocol

### Step 1 — Inventory the actors and money events

List every actor (end user, buyer, affiliate/agent, platform, vendor, channel,
developer, regulator) and every money event between them (fee, commission, due,
subscription, one-time gate, discount, subsidy, in-kind). For each event record:
payer, payee, amount, unit, period, condition/gate, and source.

Output: an actor table. No actor may appear in the diagram if it is not in the
table.

### Step 2 — Trifactorial split (include subsidy as a negative price)

Decompose the observed revenue/flow with the factorization:

$$
revenue = customers \times volume\_per\_customer \times price\_per\_unit
$$

Map the subject to its business type (membership/dues, commission marketplace,
SaaS subscription, channel/convenio, B2B contract, usage) and name the three
factors in that type's terms. Then add the fourth balancing term when a gap
exists:

$$
net\_collected = (customers \times volume \times price) - subsidy - channel\_discount
$$

Treat a discount/subsidy as a **negative price** (a real cost borne by some
actor), never as "free money". Identify which actor carries it.

### Step 3 — Segment re-check (Simpson guard)

Re-run the factorization per meaningful segment (cohort, plan, geography,
channel, new vs renewing). A total that hides a segment reversal is a wrong
conclusion. State the segment boundary and whether the direction holds.

### Step 4 — Flow diagram with amounts and V-level per arrow

Draw the money flow (text diagram is enough) where every arrow carries: amount
(or "amount unknown"), period, and V-level. Example shape:

```
Buyer --(commission 6%+VAT, V1 sector)--> Agent
Agent --(dues US$30/mo, V1 doc)--> Chamber
Chamber --(dev contract, amount NOT VERIFIABLE V0)--> Dev
Agent --(US$16/mo convenio, V1)--> Vendor  [list US$48/mo => subsidy 58%, V2 inferred]
```

Every arrow must point to a row in the Step 1 table.

### Step 5 — Absence evidence (grep/corpus with footprint)

For each "there is no X" claim (no in-app payment rail, no outcome fee, no
public price), prove absence against a named corpus: state the corpus, the
exact query/grep, and the footprint (files/endpoints/pages searched). Absence
without a corpus is an opinion.

Output: an absence table (claim, corpus, query, result count, verdict).

### Step 6 — Full arithmetic block + case ledger

Publish the complete arithmetic (LaTeX in Markdown when the site supports math):
list price, effective price, delta, percent, per-period, per-segment, and a
sensitivity table showing which number would flip the conclusion. End with a
case ledger entry:

- subject, date, sources (with V-level), computed figures, open unknowns,
  and the single falsifier that would change the conclusion.

## Output contract

A follow-the-money deliverable is done only when it contains:

1. Actor/event inventory (Step 1).
2. Trifactorial split + subsidy-as-negative-price (Step 2).
3. Segment re-check statement (Step 3).
4. Flow diagram with amount + V-level per arrow (Step 4).
5. Absence-evidence table with corpus/footprint (Step 5).
6. Full arithmetic (LaTeX) + sensitivity table + case ledger (Step 6).
7. An "uncertainty declared" list; unknown amounts stay `NOT VERIFIABLE`, never guessed.

## Failure modes (stop)

- **Magic-money story** ("they're rich somehow"): stop and trace the dues/fees/gates.
- **Single-source price**: mark V1 and seek a second independent source before
  computing a discount/subsidy (V2).
- **Subsidy with no bearer**: a discount is always someone's cost; name the bearer
  or mark the bearer `NOT VERIFIABLE`.
- **Absence by vibe**: "no payment found" without a corpus/grep is invalid.
- **Credential laundering**: never use a logged-in session to copy secrets into
  the doc; live verification records only the permitted observable result.

## Evidence note

The V-level tagging and trifactorial attribution pattern are adapted (rewritten,
not copied) from the public `iamzifei/show-me-the-money` skill pack
(CC BY-NC 4.0, 2026) as methodological inspiration; this protocol is an original
forensic variant for pricing-mechanism tracing. The CCCBR dogfood in
`rea-practice` is the first reference case.
