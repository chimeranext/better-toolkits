# google-estimate-costs — protocol (stub)

Status: stub scaffold. Fill this protocol from the sources below before treating it as a procedure.

## Scope (to fill)

- Provider: Google Cloud
- Verb: estimate (retail pricing)
- Boundary: read-only assessment. No workload mutation.

## Procedure outline (to fill)

1. Identify service, region, SKU or size, and instance count from IaC or config. Record a source per input (observed vs assumed).
2. Query retail prices: Google Cloud Pricing API (services.list, skus.list, skus/-/prices for all public SKU prices, API key for public lists).
3. Price scenarios: unit price times instances times hours (730h default month). Label every assumption.
4. Missing SKU, region, or instance count means scenario ranges plus a NOT VERIFIABLE verdict for any exact total.
5. Report the table with sources. Never present an estimate as a bill.

## Fill sources

- Google Cloud Pricing API (public services, SKUs, and prices): https://docs.cloud.google.com/billing/docs/how-to/get-pricing-information-api
- Pricing API reference: https://docs.cloud.google.com/billing/docs/reference/pricing-api/rest
- Google Cloud pricing list: https://cloud.google.com/pricing/list
- Google skills `google-cloud-waf-*` pillar set (Apache-2.0) — pattern reference only
- Google skills `gke-cost-analysis` and `cloud-logging-finops` — pattern reference only

## Guardrails

- Label every input observed, assumed, or NOT VERIFIABLE. An exact total with unknown SKU, instances, or usage is a failed run.
- Read-only by default. Issue creation and any mutation need explicit approval.
- Evidence per claim: command, output excerpt, and source path or API response.
- Reference repos are pattern sources only. Protocol text here stays original.
