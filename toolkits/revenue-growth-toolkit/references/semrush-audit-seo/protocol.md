# semrush-audit-seo — protocol

## Purpose

This skill pulls SEMrush SEO and domain data through the SEMrush
Analytics API and turns it into an audit readout: domain overview,
top organic keywords and pages, and backlink history.

## Frontier (normative)

- This skill reads competitive/SEO data. It does not track ranks on a
  schedule, crawl a site, or write content. Product surfaces for those
  jobs are the SEMrush web UI (Site Audit, Position Tracking).
- Landing design and instrumentation belong to `landing-page-design`
  and `landing-instrumentation`. Paid search planning belongs to
  `media-plan`.

## Credentials and cost (read before any call)

```bash
export SEMRUSH_API_KEY="..."   # Subscription info > API units in SEMrush
```

- The API key travels in the `key=` query parameter on Analytics API
  calls. Treat every example URL that contains the key as a password:
  never commit it, never paste it into a ticket or log line, never
  echo the full URL. Prefer variable substitution so shells do not
  print the value.
- Every report consumes API units from the subscription balance.
  Units are money and quota at once. State the expected report list
  and `display_limit` before running, and check the remaining balance
  in Subscription info > API units when a call fails without a clear
  reason.
- Start with `display_limit` small (10–100). Widen only after the
  small call returns sane rows.

## API surface (verified 2026-12-15)

Base for most reports: `GET https://api.semrush.com/` with query
parameters `type`, `key`, `domain` (or report-specific target), and
`database` (regional database code, for example `us`, `uk`, `mx`;
take the exact code from the Databases list in the docs).

| Report `type` | Answers | Required target |
|---|---|---|
| `domain_rank` | Domain overview: rank, organic/paid keywords, traffic, cost | `domain`, `database` |
| `domain_organic` | Keywords that rank for the domain | `domain`, `database` |
| `domain_organic_unique` | Top pages by organic visibility | `domain`, `database` |
| `subfolder_organic` | Keywords for one subfolder | `subfolder`, `database` |
| `backlinks_historical` | Backlink/domain history over time | `target`, `target_type=root_domain` |

Notes verified in the official docs:

- `domain_rank` defaults to columns `Dn,Rk,Or,Ot,Oc,Ad,At,Ac`
  (domain, rank, organic keywords, organic traffic, organic cost, ad
  keywords, ad traffic, ad cost). Override with `export_columns`.
- Responses are CSV, semicolon-separated by default. Set
  `export_escape=1` / `export_decode=1` only when a downstream parser
  needs them; say which form you requested.
- `backlinks_historical` examples in the docs use the
  `/analytics/v1/` path variant:
  `GET https://api.semrush.com/analytics/v1/?type=backlinks_historical&key=...&target=example.com&target_type=root_domain&export_columns=date,backlinks_num,domains_num&display_limit=5`.
  Verify the path for the exact report in the current docs before use.
- `display_limit` defaults to 10000 lines when omitted or 0 for list
  reports; page with `display_offset` instead of raising the limit
  blindly.

## Minimal working example (domain overview, cost: 1 small report)

```bash
curl -s "https://api.semrush.com/?type=domain_rank&key=${SEMRUSH_API_KEY}&domain=example.com&database=us&export_columns=Dn,Rk,Or,Ot,Oc,Ad,At,Ac"
```

Expected first line (header): `Domain;Rank;Organic Keywords;Organic Traffic;Organic Cost;Adwords Keywords;Adwords Traffic;Adwords Cost`

## Audit workflow

1. Confirm the target domain and database with the user. Wrong
   `database` silently returns another country's data.
2. Run `domain_rank` for the target and, when benchmarking, the same
   call for each competitor. One call per domain.
3. Run `domain_organic` with a small `display_limit`; sort server-side
   with `display_sort` when the report supports it instead of
   downloading everything.
4. Run `domain_organic_unique` to identify the pages that carry the
   visibility.
5. Run `backlinks_historical` for the trend, not a single-day count.
6. Deliver the readout: per-domain table, top keywords, top pages,
   backlink trend, database used, date pulled, and API units spent
   when known. Mark missing reports as not pulled; never estimate a
   number the API did not return.

## Anti-patterns

| Anti-pattern | Consequence | Fix |
|---|---|---|
| Key pasted into a shared prompt or log | Leaked paid credential | Env var only; redact URLs |
| No `display_limit` on list reports | Burned units, huge CSV | Limit first, then widen |
| Wrong `database` | Audit of the wrong market | Confirm database with user |
| Mixing `domain` and `target` params | Empty or error response | Use the param the report defines |

## Smoke checklist — PENDING

Not executed at authoring time: no SEMrush subscription or API key
existed in the authoring environment (2026-12-15). On first real use:

1. Run the `domain_rank` example for a domain the user owns, with
   `display_limit` irrelevant (single row) and one `export_columns`
   set. Expected: HTTP 200, header line plus one data line.
2. Check the API-unit balance before and after. Record the delta.
3. Run `domain_organic` with `display_limit=10`. Expected: ≤10 data
   rows in CSV.
4. Only then run the full audit workflow.

Do not claim SEMrush access until steps 1–3 pass.

## References

- SEMrush API docs, overview reports (`domain_rank`):
  https://developer.semrush.com/api/v3/seo/overview-reports/
- SEMrush API docs, domain reports (`domain_organic*`):
  https://developer.semrush.com/api/v3/seo/domain-reports/
- SEMrush API docs, backlinks (`backlinks_historical`):
  https://developer.semrush.com/api/v3/seo/backlinks/
