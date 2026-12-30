# Design

## Context

- The toolkit already owns the strategy and execution layer:
  `media-plan` (draft plan per network, drafts-first),
  `meta-graph-api` (direct Graph API patterns, zero MCP),
  `landing-instrumentation` (Pixel, Conversions API, GA4, PostHog,
  UTM scheme), `attribution-readout` (unified before/after row), and
  `social-publishing` (Publora MCP organic publishing).
- The macro-plan Fase 7 [MKT] data layer (corrected §4 [MKT]) assigns
  connector/analytics skills to this existing toolkit instead of a new
  toolkit. The correction matters: GA4 instrumentation already exists
  in `landing-instrumentation`, so the new GA4 skill covers reporting
  reads only.
- Official API surfaces verified 2026-12-15 via Context7 and direct
  fetches of official docs/specs:
  - GA4 Data API (`analyticsdata.googleapis.com/v1beta`,
    `properties/{id}:runReport`, ADC/OAuth bearer auth).
  - SEMrush Analytics API (`api.semrush.com`, `type=` reports,
    `key=` API key, CSV responses, API-unit billing).
  - Buffer GraphQL API (`https://api.buffer.com`, `account`,
    `channels`, `createPost` with `customScheduled`/`addToQueue`).
  - Hootsuite developer platform (`platform.hootsuite.com`,
    OAuth2 `member_app`/`organization_app` grants, `/v1/socialProfiles`,
    `POST /messages`, 20 req/s and 100k calls/day limits).
  - Metricool API (`app.metricool.com/api`, `X-Mc-Auth` user token
    plus `userId`/`blogId`; official `swagger.json` OpenAPI 3.0.1,
    603 paths at verification, many marked deprecated).
  - Supermetrics API access (paid entitlement: account API key,
    Hub Query Manager queries, K-JSON/JSON/Parquet output URLs that
    embed the API key).
- No credentials for any of the six services existed in the authoring
  environment. Live smokes are therefore declared PENDING in every
  protocol; none is faked.

## Goals / Non-Goals

**Goals:**

- Six installable skills in the existing toolkit with the established
  SSS shape: thin `SKILL.md` shim, full protocol in
  `references/<slug>/protocol.md`.
- Honest protocols: verified endpoints and auth flows, explicit
  frontiers with sibling skills, credential handling, and a smoke
  checklist that states exactly what to run on first real access.
- A normalized readout path: each connector ends by producing rows
  that `attribution-readout` can merge (null distinct from zero).

**Non-Goals:**

- Registering the skills in the toolkit `package.json` catalog or
  bumping marketplace versions (controller-owned, after all waves).
- Claiming or testing live access to any service.
- Building SDKs, MCP servers, or scheduled jobs. Patterns are `curl`
  and GraphQL payloads, matching `meta-graph-api` precedent.
- Duplicating `landing-instrumentation` GA4/Pixel/PostHog snippets.

## Decisions

### D1: Placement — existing toolkit, data-layer slugs

The six skills join `toolkits/revenue-growth-toolkit/`. Slugs name the
data operation, not the vendor page: `ga4-report-analytics`,
`semrush-audit-seo`, `buffer-schedule-posts`,
`hootsuite-manage-accounts`, `metricool-report-social`,
`supermetrics-extract-report`. No new toolkit means no new plugin,
marketplace entry, or bootstrap surface for this wave.

### D2: SSS shim + protocol, English protocols with bilingual triggers

Each `SKILL.md` follows the enforced SSS shape (title paragraph plus
one pointer paragraph with `(protocol SSOT)`; see
`.github/scripts/check-sss-shims.py`). Frontmatter descriptions carry
English and Spanish trigger phrases, matching the toolkit's bilingual
audience. Protocol bodies are English, following the newer short
protocols (`attribution-readout`, `social-publishing`); code stays
copy-paste-ready with environment-variable placeholders, never real
secrets.

### D3: Smoke pending — docs-verified, never live-claimed

Every protocol ends with a smoke checklist (read-only first call) and
the literal statement that the smoke is PENDING because no credentials
were available at authoring time (2026-12-15). Write smokes
(Buffer/Hootsuite scheduling) require a test channel/profile and
explicit human confirmation, so they stay pending even after read
smokes pass.

### D4: Credentials by environment variable, read-first safety

Protocols reference env vars only (`SEMRUSH_API_KEY`,
`BUFFER_ACCESS_TOKEN`, `METRICOOL_USER_TOKEN`, `GA4_PROPERTY_ID`, …).
Rules stated in each protocol: never commit a token, never paste a
secret into chat or logs, treat key-bearing URLs (SEMrush `key=`,
Supermetrics query URL) as passwords, and confirm the exact
account/channel/text/date with a human before any schedule or publish
mutation. This mirrors the `media-plan` drafts-first posture and the
`meta-graph-api` create-PAUSED discipline.

### D5: Boundaries with sibling skills are normative

- GA4 install/events/consent → `landing-instrumentation`.
- Paid campaign insights and mutations → `meta-graph-api` /
  `media-plan` (social-media-ads MCP).
- Organic publishing via Publora → `social-publishing`; Buffer and
  Hootsuite skills cover their own direct APIs, not Publora.
- Unified before/after readout → `attribution-readout` consumes the
  normalized rows these protocols produce.

## Risks

- API drift: Metricool ships a 603-path spec with deprecated routes;
  Buffer's GraphQL API replaced its REST v1; Hootsuite gates developer
  apps behind approval and plan. Mitigation in each protocol: verify
  against current official docs/spec before first live use; the smoke
  checklist is the gate, not this text.
- SEMrush API units and Supermetrics API access are billed
  entitlements. Protocols state the cost surface so an agent does not
  burn units on exploratory calls or promise free extraction.
- Catalog gate: `check-skills-catalog.py` (pre-commit) fails until the
  controller registers the six names. Skill commits in this change use
  a declared, scoped `SKIP=skills-catalog-check` (see evidence); the
  drift is intentional and exactly the six names.
