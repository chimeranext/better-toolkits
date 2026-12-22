# supermetrics-extract-report — protocol

## Purpose

This skill extracts marketing data from many sources into one
normalized output through Supermetrics: saved Hub queries, API query
URLs, and scheduled destinations (sheets, dashboards, warehouses).
Use it when the deliverable is a repeatable cross-source extract,
not a one-off platform report.

## Frontier (normative)

- Supermetrics is a connector layer, not a data source. Source-native
  skills stay authoritative for platform questions:
  `ga4-report-analytics` (GA4), `meta-graph-api` (Meta paid),
  `metricool-report-social` (social brands), `semrush-audit-seo`
  (SEO).
- Scheduling/publishing posts is NOT this skill. Use
  `buffer-schedule-posts`, `hootsuite-manage-accounts`, or
  `social-publishing`.
- The unified before/after readout stays
  `attribution-readout`; Supermetrics supplies cleaner extracts to it,
  it does not replace the readout method.

## Access and credentials (verified 2026-12-15)

Supermetrics API access is a paid account entitlement, not a free
public API:

```bash
export SUPERMETRICS_API_KEY="..."   # created/managed in the Supermetrics account
```

- The API key is embedded in every query URL. **A query URL is a
  password**: anyone with the URL can pull the data. Never commit a
  query URL, never paste one into a ticket, log, or chat. Store URLs
  in a secret store or an untracked local env file (mode `0600`).
- Supermetrics also offers a Short URL option that hides the key in
  the shown URL. The short URL still returns the data; treat it with
  the same care as the full URL.
- Product connections (the source accounts Supermetrics queries) are
  authorized per source inside Supermetrics. This skill never asks
  for source-platform passwords.

## How extraction works (verified)

1. **Build the query in the Hub.** Manage → API queries → Query
   Manager: select a data source and a connection, choose fields
   (dimensions and metrics), set the date range, and **Run** to
   preview real rows before saving anything.
2. **Save reusable queries.** Save working queries into the custom
   schema. Prefer smaller, lighter queries: fewer fields and shorter
   ranges are more stable for scheduled loads.
3. **Use relative date ranges for schedules.** Ranges such as "last 7
   days" keep incremental destinations current without edits. Absolute
   one-off extracts are fine for a single report; name the absolute
   period in the readout.
4. **Choose an output format.** From the query's URL format options
   pick the destination shape (for example K-JSON for API consumers,
   JSON, or Parquet for warehouse ingestion; the current list lives
   in the Output formats docs). Copy the resulting query URL into the
   consumer (sheet function, pipeline step, `curl`) via env var.
5. **Programmatic construction** is supported: build the query URL
   per the official Making requests / Output formats references,
   specifying data source, accounts, fields, and time range. Always
   validate a hand-built URL by previewing the same parameters in the
   Hub first; do not guess parameter names from memory.

### Destinations

The same saved query feeds: Google Sheets, Looker Studio, Excel,
Power BI, BigQuery/marketplace transfers, data-warehouse/cloud-storage
(Hub) transfers, and direct API consumers. Name the destination in
the readout; a sheet refresh and a warehouse transfer fail
differently.

## Workflow

1. Confirm with the user: source(s), connection/account labels,
   fields, period (relative vs absolute), destination.
2. In the Hub, build and preview the query. Check row counts and a
   few values against the source platform UI before saving.
3. Save to the custom schema. Record: query name, source, fields,
   period mode, output format, destination.
4. Wire the consumer with the query URL from an env var. Run one
   manual extraction.
5. Report: rows pulled, period covered, destination updated, and any
   fields dropped because the source connection lacked permission.
   Mark missing data as missing; never backfill from another source
   silently.

## Anti-patterns

| Anti-pattern | Consequence | Fix |
|---|---|---|
| Query URL committed or in a ticket | Leaked data access | Secret store; env var only |
| Hand-built URL never previewed in Hub | Silent empty extract | Preview first, then save |
| Absolute range in a scheduled query | Stale data within days | Relative range for schedules |
| One giant query, all fields, all sources | Timeout/instability | Small queries per source |
| Treating Supermetrics totals as source truth | Hidden aggregation differences | Spot-check vs source UI |

## Smoke checklist — PENDING

Not executed at authoring time: no Supermetrics account, API access,
or API key existed in the authoring environment (2026-12-15). On
first real use:

1. Confirm the account has API access and create/manage the API key
   in Supermetrics settings.
2. In Hub → API queries, build one small query (one source, last
   7 days, 3–5 fields) and Run it. Expected: preview rows render.
3. Save the query and generate its output URL (JSON or K-JSON).
   Fetch it once with `curl` using the env-var URL; never print the
   URL itself. Expected: non-empty data rows matching the preview.
4. Spot-check one metric against the source platform UI.
5. Only then schedule or wire a destination.

Do not claim Supermetrics API access until steps 1–4 pass.

## References

- Supermetrics docs, Query Manager (build, save, preview):
  https://docs.supermetrics.com/docs/how-to-use-the-query-manager
- Supermetrics docs, Making requests and Output formats (programmatic
  query URLs): https://docs.supermetrics.com/docs/how-to-connect-microsoft-fabric-to-the-supermetrics-api
- Supermetrics docs, destinations (Sheets, Looker Studio, Excel,
  Power BI, Hub/warehouse, BigQuery):
  https://docs.supermetrics.com/docs/google-sheets-data-source-connection-guide
