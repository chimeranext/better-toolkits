# Proposal

- **Change ID:** `founder-fundraising-skills`
- **Domain:** `area:venture`

## Why

The "Fundraising y founder ops" cluster of the A16z Big Ideas 2027 / YC RFS
analysis has no atomic coverage. `startup-lifecycle` is a 73-line hub that
lists `/startup-lifecycle:fundraising` and `/startup-lifecycle:investor-matching`
but ships no content for them, and `gtm-fit` (101 lines) covers positioning and
pricing but never mentions design partners (verified: 0 matches in both
`gtm-fit` and `revenue-strategy` protocols). Founders get named topics without
executable method.

## What Changes

Three atomic skills in two existing toolkits (no new toolkit):

- `startup-lifecycle-toolkit`: `fund-design-round` (round design: amount,
  instrument, milestones, investor list, process) and `fund-package-data-room`
  (the diligence package: what goes in, naming, permissions, redaction).
- `app-gtm-release-toolkit`: `gtm-find-design-partners` (source, qualify, and
  convert design partners), which references `gtm-fit` for the segment and
  `revenue-strategy` for the channel plan instead of repeating them.
- Each skill is an SSS pair: thin `SKILL.md` shim plus
  `references/<name>/protocol.md`, registered in its toolkit `package.json`.
- OpenSpec change and evidence.

## Capabilities

### New Capabilities

- `founder-fundraising`: atomic founder-ops skills for raising a round,
  packaging a data room, and finding design partners, placed in existing
  toolkits.

### Modified Capabilities

- None. The hubs (`startup-lifecycle`, `gtm-fit`, `revenue-strategy`) keep their
  content; the new skills reference them.

## Non-goals

- Do not create a new toolkit.
- Do not rewrite `startup-lifecycle`, `gtm-fit`, or `revenue-strategy`.
- Do not duplicate their text: reference by path.
- No external dependencies; prose protocols only.

## Success Criteria

- Every skill is a shim + protocol pair (SSS) and is listed in its toolkit
  `package.json`.
- `deny-delete`-style hook tests are unaffected; `check-skills-catalog` passes
  with the new names.
- `fund-design-round` and `fund-package-data-room` cite the `startup-lifecycle`
  hub; `gtm-find-design-partners` cites `gtm-fit` and `revenue-strategy`.
