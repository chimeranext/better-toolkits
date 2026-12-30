# Proposal — add-saas-ops-toolkit

**Change:** `add-saas-ops-toolkit`
**Branch:** `feat/saas-crm-skills` · Base: `origin/dev` @39e7cbc8
**Status:** Proposed. Implementation in this worktree. No push.

## Why

Revenue strategy already lives in `revenue-growth-toolkit` (AAARRR,
media plan, pricing, funnel analysis, pipeline health, budget pacing).
That toolkit decides what to do. It does not operate the SaaS tools
where the work happens. Tasks live in ClickUp. Bases live in Airtable.
Meetings live in Calendly. Forms live in Typeform. Campaigns live in
ActiveCampaign. Lead records live in NoCRM.

This change adds a new toolkit for tool operation only. The CRM
strategy stays in `revenue-growth-toolkit`. This toolkit does not
copy, replace, or edit it.

Note on sources: the macro-plan file named in the contract was not
found in this repository at the base commit. The scope in this
proposal follows the contract text, the frontier rule in the
contract, and the peer patterns in `toolkits/logistics-toolkit/`,
`toolkits/revenue-growth-toolkit/skills/`, and `shared/skills/gwscli*`.
The missing macro-plan is recorded as an open item in the evidence
file. No requirement in this change depends on invented macro-plan
text.

## What Changes

- New `toolkits/saas-ops-toolkit/` with `.claude-plugin/plugin.json`
  (v0.1.0), `package.json` with a six-skill catalog, and a `README.md`
  that states the frontier against `revenue-growth-toolkit`.
- Six flat skills. Each skill is a thin `SKILL.md` shim plus a full
  protocol at `references/<name>/protocol.md`:
  1. `clickup-manage-tasks` — teams, spaces, lists, tasks.
  2. `airtable-manage-bases` — bases, tables, records.
  3. `calendly-schedule-meetings` — event types, scheduled events.
  4. `typeform-build-forms` — forms, fields, response reads.
  5. `activecampaign-manage-campaigns` — lists, contacts, campaigns.
  6. `nocrm-manage-pipeline` — leads and pipeline record operations.
- OpenSpec change material for this toolkit: proposal, design,
  tasks, delta spec, and evidence.

## Non-goals

- No edit to `toolkits/revenue-growth-toolkit/`.
- No edit to the root `.claude-plugin/marketplace.json`. Marketplace
  registration is a controller step after review.
- No claim of a live operation against a real account. No smoke test
  ran against a vendor account in this change. Each protocol states
  that its live proof is pending.

## Success Criteria

- Six shims pass the repository skill checks that apply to this
  toolkit.
- The `package.json` catalog lists exactly the six skill names.
- `openspec check add-saas-ops-toolkit --strict` passes.
- Every write operation in every protocol requires user check
  and a read-back check step.
- No secret, token, or account identifier appears in any file.
