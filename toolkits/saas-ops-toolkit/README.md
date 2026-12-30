# SaaS Ops Toolkit

SaaS tool operation for startups and fractional CTO teams. Tasks in
ClickUp. Bases in Airtable. Meetings in Calendly. Forms in Typeform.
Email campaigns in ActiveCampaign. Lead records in NoCRM.

This toolkit operates the tools. It does not set revenue strategy.

## Frontier against revenue-growth-toolkit

One rule: strategy stays upstream, tool operation stays here.

| Question | Owner |
|---|---|
| Which channel, budget, price, or funnel step? | `revenue-growth-toolkit` |
| Pipeline coverage, forecast accuracy, velocity? | `revenue-ops` (upstream) |
| Triage a messy pipeline into ordered work? | `revenue-ops-triage` (upstream) |
| Create or update a task in ClickUp? | `clickup-manage-tasks` (here) |
| Create a record in an Airtable base? | `airtable-manage-bases` (here) |
| Book or list a Calendly event? | `calendly-schedule-meetings` (here) |
| Build a Typeform form or read responses? | `typeform-build-forms` (here) |
| Send mechanics for an ActiveCampaign campaign? | `activecampaign-manage-campaigns` (here) |
| Create or move a NoCRM lead record? | `nocrm-manage-pipeline` (here) |

Boundary cases:

- NoCRM: record operations live here. Pipeline health analysis
  (coverage, forecast, velocity) stays in upstream `revenue-ops`.
- ActiveCampaign: send mechanics live here. Campaign strategy,
  budget pacing, and kill rules stay in `revenue-growth-toolkit`.
- Typeform: form build and response reads live here. Feedback
  analysis (for example course Kirkpatrick reads) stays with the
  existing feedback skills.

If a request asks why, how much, or in what order, the answer is
upstream. If a request asks to create, read, update, or delete a
record in a named tool, the answer is in this toolkit.

## Skills

| Skill | Tool | Operations |
|---|---|---|
| `clickup-manage-tasks` | ClickUp | Teams, spaces, lists, tasks |
| `airtable-manage-bases` | Airtable | Bases, tables, records |
| `calendly-schedule-meetings` | Calendly | Event types, scheduled events, booking links |
| `typeform-build-forms` | Typeform | Forms, fields, response reads |
| `activecampaign-manage-campaigns` | ActiveCampaign | Lists, contacts, campaigns, sends |
| `nocrm-manage-pipeline` | NoCRM | Leads, pipeline steps, record moves |

## Safety rules (all skills)

- The token comes from a named environment variable. The user owns
  the token. No secret enters the repository, chat, or logs.
- Check endpoint and field names against the vendor surface before
  the first call. Vendor surfaces drift.
- Read before write. Show the exact payload. Get check.
  Then write. Read the object back after the write.
- An `429` response means stop, wait, retry once, then report.

## Check status

No live smoke test ran against a vendor account for this toolkit.
Each protocol states that its live proof is pending. A read
operation with a user-owned token is the first smoke step for each
tool.

## Layout

- `skills/<name>/SKILL.md` — thin shim (routing plus protocol link)
- `references/<name>/protocol.md` — full protocol (SSOT)
- `package.json` — skill catalog (source `chimeranext/better-toolkits`)
- `.claude-plugin/plugin.json` — plugin identity, v0.1.0, BSL-1.1
