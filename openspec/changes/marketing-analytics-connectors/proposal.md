# Proposal

Change ID: `marketing-analytics-connectors`
Spec domain: `toolkit:revenue-growth-toolkit`
Base: `origin/dev` @ `39e7cbc8` · Branch: `feat/marketing-analytics`

## Why

The existing `revenue-growth-toolkit` owns strategy and paid-media
execution (`media-plan`, `meta-graph-api`, `creative-testing`,
`budget-pacing`, `kill-rules`, `attribution-readout`) and landing
instrumentation (`landing-instrumentation`). It has no data-layer skills
for the analytics and publishing connectors that feed those readouts:
GA4 reporting, SEMrush SEO data, Buffer and Hootsuite scheduling,
Metricool social reporting, and Supermetrics extraction. Agents
therefore improvise API calls per task, with no shared credential,
safety, or smoke-test discipline.

## What Changes

- Add six connector skills to the existing toolkit, each a thin SSS
  shim (`toolkits/revenue-growth-toolkit/skills/<slug>/SKILL.md`) plus a
  full protocol SSOT
  (`toolkits/revenue-growth-toolkit/references/<slug>/protocol.md`):
  - `ga4-report-analytics` — GA4 Data API reporting only. GA4
    instrumentation (gtag, events, Measurement Protocol, consent)
    stays in `landing-instrumentation` and is not duplicated.
  - `semrush-audit-seo` — SEMrush Analytics API domain/keyword/
    backlink reports for SEO audits.
  - `buffer-schedule-posts` — Buffer GraphQL API scheduling.
  - `hootsuite-manage-accounts` — Hootsuite developer platform
    social profiles and message scheduling.
  - `metricool-report-social` — Metricool API brand timelines and
    aggregations.
  - `supermetrics-extract-report` — Supermetrics API/Hub extraction
    to sheets, warehouses, and scheduled destinations.
- Every protocol states credentials by environment variable, a
  read-first safety posture (human confirmation before any publish or
  schedule mutation), official-doc sources verified 2026-12-15, and a
  live smoke checklist declared as PENDING: no account credentials
  existed in the authoring environment.
- This change does not register the six names in
  `toolkits/revenue-growth-toolkit/package.json` and does not bump the
  root marketplace manifest. The controller integrates the catalog
  after all parallel waves land.

## Capabilities

### New Capabilities

- `marketing-analytics-connectors`: data-layer connector skills for
  GA4 reporting, SEMrush SEO audit data, Buffer scheduling, Hootsuite
  account/message management, Metricool social reporting, and
  Supermetrics extraction, inside the existing
  `revenue-growth-toolkit`.

### Modified Capabilities

- None. Existing toolkit skills are not modified. Frontiers with
  `landing-instrumentation` (GA4 install), `meta-graph-api` (paid
  insights), `media-plan` (drafts-first planning), `social-publishing`
  (Publora MCP publishing), and `attribution-readout` (unified readout)
  are declared in each new protocol.

## Non-Goals

- No live API access is claimed. No GA4 property, SEMrush key, Buffer
  token, Hootsuite app, Metricool token, or Supermetrics account was
  used. Each protocol declares its smoke test PENDING.
- No toolkit `package.json` catalog entry and no marketplace version
  bump in this change; the controller owns both.
- No new MCP server, script, or CLI binary. Skills document direct
  HTTP/GraphQL patterns with `curl` per the toolkit precedent
  (`meta-graph-api`).
- No instrumentation guidance. Installing tags or events on a landing
  remains `landing-instrumentation`.

## Success Criteria (verifiable)

- Six shim + protocol pairs exist at the claimed paths and pass
  `python3 .github/scripts/check-sss-shims.py` with no new violations.
- Each protocol names its official documentation sources and a
  PENDING smoke checklist; no protocol claims a live run.
- `python3 .github/scripts/check-skills-catalog.py` reports exactly
  the six new names as `missing_in_catalog` for
  `revenue-growth-toolkit` (controller-owned catalog integration).
- Execution evidence exists at
  `openspec/changes/marketing-analytics-connectors/evidence/evidence-mkt-analytics.md`.
