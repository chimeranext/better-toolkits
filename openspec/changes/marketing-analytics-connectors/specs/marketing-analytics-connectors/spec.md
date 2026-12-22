# marketing-analytics-connectors Specification

## Purpose

Data-layer connector skills inside the existing
`revenue-growth-toolkit`: GA4 reporting, SEMrush SEO audit data,
Buffer scheduling, Hootsuite account/message management, Metricool
social reporting, and Supermetrics extraction. Strategy and paid
execution stay in the pre-existing toolkit skills.

## ADDED Requirements

### Requirement: Six SSS skill pairs in the existing toolkit

The repo SHALL contain, for each slug in `ga4-report-analytics`,
`semrush-audit-seo`, `buffer-schedule-posts`,
`hootsuite-manage-accounts`, `metricool-report-social`, and
`supermetrics-extract-report`, a thin shim at
`toolkits/revenue-growth-toolkit/skills/<slug>/SKILL.md` and a protocol
at `toolkits/revenue-growth-toolkit/references/<slug>/protocol.md`.
Each shim body SHALL be exactly a title paragraph plus one pointer
paragraph containing the protocol link and `(protocol SSOT)`.

#### Scenario: SSS gate stays green
- **WHEN** `python3 .github/scripts/check-sss-shims.py` runs
- **THEN** it reports no new violations for the six slugs

### Requirement: GA4 skill reports data and never installs instrumentation

The `ga4-report-analytics` protocol SHALL cover only GA4 Data API
reads (`runReport`, metadata, pagination, filters). It SHALL NOT
contain tag-installation instructions; installation, events, and
consent remain owned by `landing-instrumentation`, and the protocol
SHALL state that frontier explicitly.

#### Scenario: User asks to install GA4 on a landing
- **WHEN** the request is installation rather than reporting
- **THEN** the agent routes to `landing-instrumentation` instead of following GA4 event snippets from this skill

### Requirement: Every protocol declares its live smoke PENDING

Each of the six protocols SHALL include a read-first smoke checklist
and a statement that the smoke is PENDING because no service
credentials were available at authoring time (2026-12-15). No protocol
SHALL claim a live run, a verified account, or real data.

#### Scenario: First real use of a connector
- **WHEN** an agent runs a connector for the first time with real credentials
- **THEN** it executes the protocol's read-only smoke first and reports the result before any report or schedule mutation

### Requirement: Credentials are referenced, never embedded

Protocols SHALL reference credentials only by environment variable
name. No protocol SHALL contain a real token, key, or key-bearing URL.
SEMrush `key=` URLs and Supermetrics query URLs SHALL be described as
secrets that must not enter commits, tickets, or logs.

#### Scenario: Example commands stay copy-paste ready
- **WHEN** a user copies a protocol example
- **THEN** every secret position is an environment variable such as `${SEMRUSH_API_KEY}`, never a literal value

### Requirement: Publish-capable skills require human confirmation

The `buffer-schedule-posts` and `hootsuite-manage-accounts` protocols
SHALL require explicit human confirmation of the exact channel or
social profile, text, and scheduled time before any `createPost` or
`POST /messages` call.

#### Scenario: Scheduling request is ambiguous
- **WHEN** the target channel or time is not fully specified
- **THEN** the agent lists the resolved channels/profiles and asks for confirmation instead of scheduling

### Requirement: Catalog integration stays with the controller

This change SHALL NOT modify `toolkits/revenue-growth-toolkit/package.json`
or the root marketplace manifest. The catalog gate SHALL report exactly
the six new names as missing until the controller registers them.

#### Scenario: Controller integrates the catalog
- **WHEN** the controller adds the six names to the toolkit `package.json` `skills` list
- **THEN** `python3 .github/scripts/check-skills-catalog.py` passes for `revenue-growth-toolkit` with no other change

### Requirement: Execution evidence is recorded in the change folder

The change SHALL contain
`openspec/changes/marketing-analytics-connectors/evidence/evidence-mkt-analytics.md`
listing created files, commands run, gate results, scoped hook skips,
and the per-skill verification or pending-smoke status.

#### Scenario: Reviewer audits the wave
- **WHEN** a reviewer opens the evidence file
- **THEN** every claimed path and command is listed with its outcome, including the catalog-check skip and its reason
