# Design

## Context

Two hubs already own the vocabulary of this space but not the method:

- `startup-lifecycle` (73-line protocol) lists
  `/startup-lifecycle:fundraising` (SAFE notes, equity split, cap table, demo
  prep, financial modeling) and `/startup-lifecycle:investor-matching`
  (5-axis framework) as commands, with no content behind them.
- `gtm-fit` (101 lines) covers positioning, minimum viable segment, SLIP, and
  pricing intent, but never mentions design partners (0 matches).
- `revenue-strategy` (23 lines) is a thin AAARRR strategy layer.

## Decisions

### Skills go into existing toolkits

| Skill | Toolkit | Rationale |
|---|---|---|
| `fund-design-round` | `startup-lifecycle-toolkit` | The hub already names fundraising; the skill is the executable method behind that command. |
| `fund-package-data-room` | `startup-lifecycle-toolkit` | Same domain (the diligence side of a raise); no other toolkit has a data-room scope. |
| `gtm-find-design-partners` | `app-gtm-release-toolkit` | Lives next to `gtm-fit`; `revenue-growth` is channel/ads execution, not partner discovery. |

No new toolkit: the cluster maps onto scopes that already exist.

### Reference, do not repeat

Each protocol opens with a "Read first" block linking the hub it extends
(`startup-lifecycle` protocol for the two fund skills; `gtm-fit` and
`revenue-strategy` for design partners) and states what it does NOT repeat
(segment definition, pricing, channel mix). The new skill owns only the delta:
round mechanics, diligence packaging, and partner sourcing/conversion.

### SSS shape

Thin `SKILL.md` (frontmatter `name` + `description` with trigger phrases, then
one line pointing at the protocol) plus a full
`references/<name>/protocol.md`. Registered in the toolkit `package.json`
`skills` array so `check-skills-catalog` sees them.

### Content outline per protocol

- `fund-design-round`: readiness gate -> round math (runway, amount, dilution)
  -> instrument choice (SAFE / note / priced) -> milestone plan -> investor
  pipeline -> materials checklist -> process cadence -> term sheet and close.
- `fund-package-data-room`: index by folder -> source of each artifact ->
  naming and permissions -> redaction rules -> diligence checklist -> access
  by stage.
- `gtm-find-design-partners`: definition and criteria -> sourcing channels ->
  outreach -> qualification call -> pilot agreement -> feedback cadence ->
  conversion to paid -> metrics.

## Risks

- Overlap with the hubs if a protocol restates their text: mitigated by the
  "Read first / not repeated here" block and by citing section names instead
  of copying.
- Toolkit ownership drift: the placement table above is recorded in the
  proposal and here.

## Verification

- SSS shape: shim frontmatter + protocol > 500 B for each skill.
- `check-skills-catalog` passes with the new names.
- Cross-references resolve (paths exist in the same worktree).
