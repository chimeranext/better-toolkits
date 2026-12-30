# azure-estimate-costs — protocol (stub)

Status: stub scaffold. Fill this protocol from the sources below before treating it as a procedure.

## Scope (to fill)

- Provider: Azure
- Verb: estimate (retail pricing)
- Boundary: read-only assessment. No workload mutation.

## Procedure outline (to fill)

1. Identify service, region, SKU or size, and instance count from IaC or config. Record a source per input (observed vs assumed).
2. Query retail prices: Azure Retail Prices API (unauthenticated, api-version=2023-01-01-preview, case-sensitive filters, 1000-item pages via NextPageLink).
3. Price scenarios: unit price times instances times hours (730h default month). Label every assumption.
4. Missing SKU, region, or instance count means scenario ranges plus a NOT VERIFIABLE verdict for any exact total.
5. Report the table with sources. Never present an estimate as a bill.

## Fill sources

- Azure Retail Prices REST API: https://prices.azure.com/api/retail/prices?api-version=2023-01-01-preview
- Azure pricing calculator: https://azure.microsoft.com/en-us/pricing/calculator/
- Retail Prices API overview: https://learn.microsoft.com/en-us/rest/api/cost-management/retail-prices/azure-retail-prices
- Microsoft azure-skills `azure-cost` plugin (cost-estimation, cost-analysis, cost-governance, cost-optimization) — pattern reference only
- Microsoft azure-skills `azure-advisor-cost-optimization` — pattern reference only

## Guardrails

- Label every input observed, assumed, or NOT VERIFIABLE. An exact total with unknown SKU, instances, or usage is a failed run.
- Read-only by default. Issue creation and any mutation need explicit approval.
- Evidence per claim: command, output excerpt, and source path or API response.
- Reference repos are pattern sources only. Protocol text here stays original.
