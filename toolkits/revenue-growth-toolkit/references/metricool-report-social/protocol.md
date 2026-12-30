# metricool-report-social — protocol

## Purpose

This skill reads per-brand social analytics from the Metricool API:
brand resolution, metric timelines, and period aggregations. Output
rows feed `attribution-readout` for the organic/social layer.

## Frontier (normative)

- This skill reports. Scheduling posts belongs to
  `buffer-schedule-posts`, `hootsuite-manage-accounts`, or
  `social-publishing` (Publora MCP). Do not schedule from Metricool
  endpoints in this skill.
- Paid campaign deep-dives belong to `meta-graph-api` and
  `media-plan`, even where Metricool also exposes ads stats.
- Web GA4 reporting belongs to `ga4-report-analytics`.

## Credentials

```bash
export METRICOOL_USER_TOKEN="..."   # userToken, from Metricool account settings
export METRICOOL_USER_ID="1234567"  # Metricool account user identifier
export METRICOOL_BLOG_ID="1234567"  # brand identifier (blogId), visible in the app URL
```

Authentication contract (official API guide, verified 2026-12-15):

- Base URL: `https://app.metricool.com/api`
- Header: `X-Mc-Auth: ${METRICOOL_USER_TOKEN}` on every call
- Query: `userId` and `blogId` identify the user and the brand on
  calls. Include both unless the specific endpoint resolves the brand
  another way; when unsure, include them — the official guide states
  all endpoints require the three identifiers.

Rules: env vars only; never commit the token; never echo full URLs
with headers in shared logs.

## API surface (verified 2026-12-15)

The official machine-readable spec is
`https://app.metricool.com/api/swagger.json` (OpenAPI 3.0.1,
603 paths at verification). Download the current spec before first
real use and prefer non-deprecated `/v2/` paths: a large part of the
spec is marked `deprecated: true` with `/v2/` replacements named in
the description. Treat endpoint paths below as the verified subset,
not the whole surface.

| Endpoint | Answers |
|---|---|
| `GET /admin/simpleProfiles` | Brands (profiles) of the account — smoke call |
| `GET /stats/timeline/{metric}` | Time-series values for one metric over a period |
| `GET /stats/aggregations/{category}` | Metrics aggregated for a period, filtered by category |
| `GET /stats/values/{category}` | Metric values for a concrete day, filtered by category |
| `GET /v2/analytics/aggregation` | Aggregation with required `network`, `metric`, `from`, `to` (optional `timezone`, `subject`, `scope`) |

Dimension/metric catalogs also exist in the spec (`/stats/...` per
provider posts endpoints, `/v2/analytics/catalogs/...`). Read the
current swagger for the exact provider path (`instagram`, `facebook`,
`linkedin`, `twitter`, `youtube`, `tiktok`, …) before calling;
provider path names are not interchangeable.

## Minimal working examples

Resolve brands (smoke call, read-only):

```bash
curl -s -H "X-Mc-Auth: ${METRICOOL_USER_TOKEN}" \
  "https://app.metricool.com/api/admin/simpleProfiles?blogId=${METRICOOL_BLOG_ID}&userId=${METRICOOL_USER_ID}"
```

Period aggregation (v2 analytics):

```bash
curl -s -G -H "X-Mc-Auth: ${METRICOOL_USER_TOKEN}" \
  "https://app.metricool.com/api/v2/analytics/aggregation" \
  --data-urlencode "userId=${METRICOOL_USER_ID}" \
  --data-urlencode "blogId=${METRICOOL_BLOG_ID}" \
  --data-urlencode "network=instagram" \
  --data-urlencode "metric=followers" \
  --data-urlencode "from=2026-11-01" \
  --data-urlencode "to=2026-11-30"
```

Exact metric and category names come from the current swagger spec
and catalogs; the example shows the call shape, not a guaranteed
metric vocabulary. Verify before reporting numbers.

## Workflow

1. Resolve brands with `simpleProfiles`; confirm the target `blogId`
   with the user when more than one brand exists.
2. Pull the timeline or aggregation for the agreed period and
   network. State the period as absolute dates in the readout.
3. Normalize each result to a readout row: brand, network, metric,
   period, value. Keep null distinct from 0; never coerce.
4. Name the spec version/date used (`swagger.json` pull date) in the
   readout footer, because Metricool deprecates paths frequently.

## Anti-patterns

| Anti-pattern | Consequence | Fix |
|---|---|---|
| Calling a `deprecated: true` path | Works today, breaks silently | Check spec; prefer `/v2/` |
| Wrong `blogId` after brand switch | Report for the wrong brand | Resolve `simpleProfiles` each session |
| Guessing provider/metric names | Empty or error responses | Read catalogs in current spec |
| Scheduling via stats endpoints | Out-of-scope mutation | Route to scheduling skills |

## Smoke checklist — PENDING

Not executed at authoring time: no Metricool token, user id, or brand
existed in the authoring environment (2026-12-15). On first real use:

1. Download `https://app.metricool.com/api/swagger.json`; confirm the
   paths above still exist and are not deprecated. Record the spec
   pull date.
2. Run `GET /admin/simpleProfiles` with the three identifiers.
   Expected: HTTP 200, brand list containing the target `blogId`.
3. Run one `/stats/timeline/{metric}` or `/v2/analytics/aggregation`
   call for a short past period. Expected: HTTP 200 with values.
4. Only then produce a social readout.

Do not claim Metricool access until steps 1–3 pass.

## References

- Metricool API guide (auth contract, base URL):
  https://app.metricool.com/resources/apidocs/index.html
- Official OpenAPI spec (verify every path before use):
  https://app.metricool.com/api/swagger.json
- Consumer skill: `references/attribution-readout/protocol.md`
