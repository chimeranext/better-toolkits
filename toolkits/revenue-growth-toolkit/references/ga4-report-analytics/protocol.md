# ga4-report-analytics — protocol

## Purpose

This skill reads GA4 reporting data through the GA4 Data API. It
produces the acquisition and activation rows that
`attribution-readout` merges with paid-media insights.

## Frontier (normative)

- Installing the GA4 tag, events, Measurement Protocol, or consent is
  NOT this skill. That work belongs to `landing-instrumentation`.
- If the user asks to install GA4, stop and route to
  `landing-instrumentation`.
- Paid campaign mutations and insights belong to `meta-graph-api` and
  `media-plan`. Product behavior belongs to PostHog.

## Credentials

No secret lives in this repository. Provide credentials by
environment:

```bash
export GA4_PROPERTY_ID="123456789"          # numeric property ID, not G-XXX
export GOOGLE_CLOUD_PROJECT="my-project"    # quota / billing project
# Option A: Application Default Credentials (ADC)
gcloud auth application-default login
# Option B: service-account key file, path only in env
export GOOGLE_APPLICATION_CREDENTIALS="/path/to/key.json"
```

Grant the identity explicit access to the GA4 property
(Admin → Property access management, Viewer role or higher). A token
without property access returns permission errors, not empty reports.

## API surface (verified 2026-12-15)

Base: `https://analyticsdata.googleapis.com/v1beta`

| Operation | Endpoint |
|---|---|
| Run a report | `POST /properties/{PROPERTY_ID}:runReport` |
| Batch reports | `POST /properties/{PROPERTY_ID}:batchRunReports` |
| Realtime report | `POST /properties/{PROPERTY_ID}:runRealtimeReport` |
| Dimension/metric catalog | `GET /properties/{PROPERTY_ID}/metadata` |

Auth: `Authorization: Bearer <access-token>`. With ADC, get a token
with `gcloud auth application-default print-access-token`. Add header
`x-goog-user-project: ${GOOGLE_CLOUD_PROJECT}` when ADC quota must
charge a specific project.

### Run a report — minimal working example

```bash
curl -s -X POST \
  -H "Authorization: Bearer $(gcloud auth application-default print-access-token)" \
  -H "x-goog-user-project: ${GOOGLE_CLOUD_PROJECT}" \
  -H "Content-Type: application/json" \
  -d '{
    "dateRanges": [{"startDate": "7daysAgo", "endDate": "today"}],
    "dimensions": [{"name": "date"}, {"name": "sessionSourceMedium"}],
    "metrics": [{"name": "activeUsers"}, {"name": "sessions"}, {"name": "keyEvents"}],
    "limit": "1000"
  }' \
  "https://analyticsdata.googleapis.com/v1beta/properties/${GA4_PROPERTY_ID}:runReport"
```

## Rules that prevent wrong data

1. **Verify names before use.** Dimension and metric names change
   between API versions. Call the `metadata` endpoint (or the Query
   Explorer) and copy exact names. Do not guess them.
2. **Conversions were renamed.** GA4 calls the concept key events;
   the current API metric is `keyEvents`. Old `conversions` examples
   from Universal Analytics material do not apply.
3. **Paginate explicitly.** `offset` and `limit` are strings. Default
   limit is 10000; the hard maximum per request is 250000 rows.
   Compare `rowCount` in the response with rows received; if they
   differ, page until they match.
4. **Date ranges are inclusive.** `startDate`/`endDate` accept
   `YYYY-MM-DD`, `today`, `yesterday`, or `NdaysAgo`. Intraday data is
   incomplete; say so in the readout.
5. **Respect quota.** The Data API enforces token-bucket and daily
   quotas per project. Prefer one broad report over many narrow ones;
   use `batchRunReports` (max 5 reports) for related cuts.
6. **Null is not zero.** A missing dimension value is an empty string
   in the row. Keep it distinct from a metric value of 0 when passing
   rows to `attribution-readout`; never coerce.

## Filters

Use `dimensionFilter` for dimension predicates (for example exact
`sessionSourceMedium = google / cpc`) and `metricFilter` for metric
predicates after aggregation. Do not mix the two filter types: the
API rejects a metric name in `dimensionFilter`.

## Output contract

Return one row per dimension combination with:

- the requested period (absolute start and end dates, never relative
  strings like `7daysAgo`),
- dimensions as returned, byte-for-byte,
- metrics as numbers (GA4 returns strings; parse, do not round
  silently),
- `rowCount` and the `offset` used, so the consumer can prove
  completeness.

## Anti-patterns

| Anti-pattern | Consequence | Fix |
|---|---|---|
| Guessing metric names | HTTP 400, blocked work | Read `metadata` first |
| One call per day in a loop | Quota exhaustion | One report, `date` dimension |
| Reporting today as final | Intraday undercount | Label intraday or end yesterday |
| Treating empty dimension as 0 | False acquisition rows | Keep null distinct |

## Smoke checklist — PENDING

Not executed at authoring time: no GA4 property or Google credentials
existed in the authoring environment (2026-12-15). On first real use,
run in order:

1. `GET /properties/${GA4_PROPERTY_ID}/metadata` with a valid bearer
   token. Expected: HTTP 200 with dimension/metric lists.
2. The minimal `runReport` above. Expected: HTTP 200, `rowCount` ≥ 1,
   rows for the last 7 days.
3. Repeat with `offset` beyond `rowCount`. Expected: empty rows, no
   error.
4. Only then produce a readout with real period dates.

Do not claim GA4 access until steps 1–3 pass.

## References

- GA4 Data API quickstart (runReport curl):
  https://developers.google.com/analytics/devguides/reporting/data/v1/quickstart
- RunReportRequest fields:
  https://developers.google.com/analytics/devguides/reporting/data/v1/rest/v1beta/properties/runReport
- Frontier skill: `references/landing-instrumentation/protocol.md`
- Consumer skill: `references/attribution-readout/protocol.md`
