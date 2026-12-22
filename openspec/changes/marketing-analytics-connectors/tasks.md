# Tasks

## 1. OpenSpec change

- [x] 1.1 Write `proposal.md`, `design.md`, and delta spec
  `specs/marketing-analytics-connectors/spec.md` (ADDED requirements
  with scenarios)
- [x] 1.2 Commit the OpenSpec change in a logical CvC commit
  (STE prose gate)

## 2. Connector skills (shim + protocol per skill)

- [x] 2.1 `ga4-report-analytics`: GA4 Data API `runReport` reporting
  protocol; instrumentation stays in `landing-instrumentation`
- [x] 2.2 `semrush-audit-seo`: SEMrush Analytics API reports
  (`domain_rank`, `domain_organic`, `domain_organic_unique`,
  `backlinks_historical`) with API-unit discipline
- [x] 2.3 `buffer-schedule-posts`: Buffer GraphQL `channels` +
  `createPost` scheduling with human confirmation before mutation
- [x] 2.4 `hootsuite-manage-accounts`: Hootsuite OAuth2 grants,
  `/v1/socialProfiles`, `POST /messages`, rate-limit headers
- [x] 2.5 `metricool-report-social`: Metricool `X-Mc-Auth` auth,
  `simpleProfiles` smoke, timeline/aggregation endpoints from the
  official swagger spec
- [x] 2.6 `supermetrics-extract-report`: Supermetrics API access,
  Hub Query Manager queries, key-bearing output URLs handled as
  secrets

## 3. Verification

- [x] 3.1 `check-sss-shims.py` passes with no new violations
- [x] 3.2 `check-skills-catalog.py` reports exactly the six new names
  as missing from the toolkit catalog (controller-owned integration)
- [x] 3.3 STE prose gate (`prose_gate.py commit-msg`) passes for every
  commit message; markdown prose gate passes on the six shims
  (protocol bodies keep normal technical punctuation; the enforced
  markdown gate covers `engineering-standards` only)
- [ ] 3.4 Live read smokes for the six services (PENDING: no
  credentials in the authoring environment; run each protocol's
  smoke checklist on first real access)
- [ ] 3.5 Controller: register the six names in
  `toolkits/revenue-growth-toolkit/package.json`, bump versions per
  marketplace policy, and remove the catalog `SKIP`

## 4. Evidence and handoff

- [x] 4.1 Record files, commands, and per-skill verification status in
  `evidence/evidence-mkt-analytics.md`
- [x] 4.2 Delete the subordinate contract file before the final commit;
  staging limited to claimed paths; no push
