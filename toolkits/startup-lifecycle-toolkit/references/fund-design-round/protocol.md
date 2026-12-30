# fund-design-round — protocol SSOT

## Read first

- [`startup-lifecycle`](../../skills/startup-lifecycle/SKILL.md) hub:
  `/startup-lifecycle:fundraising` (SAFE notes, equity split, cap table, demo
  prep, financial modeling) and `/startup-lifecycle:investor-matching`
  (5-axis framework). The hub owns the journey; this protocol owns the round.
- Not repeated here: the lifecycle phases, entity formation, vesting, the
  5-axis investor evaluation, and the overall founder journey.
- Diligence packaging: [`fund-package-data-room`](../../skills/fund-package-data-room/SKILL.md).

## 1. Readiness gate

Stop here and fix the gap before designing the round:

- [ ] Incorporation, cap table, and IP assignments are clean.
- [ ] A 12-month operating plan exists (hiring, spend, milestones).
- [ ] There is traction evidence for the stage (revenue, retention, pilots,
      or a decided technical milestone with a demo).
- [ ] Founder equity and vesting are documented (see the hub).
- [ ] The reason to raise now is written in one sentence (what the money
      unlocks that bootstrapping cannot).

## 2. Round math

1. Monthly burn `B` (actual, last 3 months average, plus planned hires).
2. Target runway after close: 18-24 months.
3. Amount `A = B × runway + 3 months buffer + one-time costs`.
4. Dilution target `d` (15-25% for pre-seed/seed). Implied post-money
   valuation `V = A / d`.
5. Sanity check: `V` must be defensible with next-round math (the next
   round needs 3-5x step-up on milestones, not on the market).

Write the three-line summary: `A`, `B`, `runway`, `d`, `V`, and the milestone
each tranche of `A` buys.

## 3. Instrument choice

| Instrument | Use when | Watch |
|---|---|---|
| SAFE (post-money cap) | Pre-seed/seed, few investors, speed matters | Cap stacks silently; use one cap or MFN carefully |
| SAFE + discount | Investors want a discount instead of a cap | Discount and cap can both trigger: know which wins |
| Convertible note | Bridge, or investors insist on interest/maturity | Interest, maturity date, and conversion terms |
| Priced round | Seed+/Series A with a lead and a term sheet | Legal cost, preferences, board seats, info rights |

Record the choice and why the others were rejected. The instrument changes
the cap-table math: model it before promising a number.

## 4. Milestone plan

| Milestone | Cost | KPI it produces | Unlocks |
|---|---|---|---|
| M1 | | | |
| M2 | | | |

Each milestone must be the kind a next-round investor pays a step-up for.

## 5. Investor pipeline

Track one row per investor:

```markdown
| Investor | Type (fund/angel/family) | Check size | Stage fit | Warm path | Status | Next action | Date |
```

- Build 30-50 targets from thesis fit, stage fit, and check size.
- Status ladder: `identified` -> `warm intro` -> `first meeting` -> `partner
  meeting` -> `diligence` -> `soft circle` -> `committed` -> `closed`.
- Never name a lead before it is real; run meetings in parallel so the
  process has a clock.

## 6. Materials checklist

- [ ] 10-12 slide deck (problem, solution, demo, traction, market, model,
      team, ask).
- [ ] Financial model (3 years, driver-based, with assumptions tab).
- [ ] Cap table (current and post-close).
- [ ] One-page memo (the "why now").
- [ ] Data room (see `fund-package-data-room`).
- [ ] Instrument docs (SAFE/note/priced template reviewed by counsel).

## 7. Process cadence

Typical 10-12 week process: weeks 1-2 materials + list, weeks 3-6 first
meetings (aim 4-6/week), weeks 7-9 partner meetings and diligence, weeks
10-12 term sheets and close. Parallelize; a single-thread process loses
leverage.

## 8. Term sheet and close

Review at minimum: valuation and cap, instrument, liquidation preference
(1x non-participating is the baseline), anti-dilution, pro-rata rights,
board seats and observers, information rights, and the milestone or no
conditions you can live with.

Close checklist: signed docs, wire received, cap table updated, board
notification, and the announcement plan.

## Done

The round is done when: money is in the bank, the cap table in the repo
matches the signed docs, the data room is closed or archived, and the
milestone plan is in the operating plan.
