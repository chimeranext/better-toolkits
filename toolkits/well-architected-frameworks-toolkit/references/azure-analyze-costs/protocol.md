# azure-analyze-costs — protocol (stub)

Status: stub scaffold. Fill this protocol from the sources below before treating it as a procedure.

## Scope (to fill)

- Provider: Azure
- Verb: analyze (actual spend)
- Boundary: read-only assessment. No workload mutation.

## Procedure outline (to fill)

1. Confirm billing-account read access first. No access means NOT VERIFIABLE for actuals.
2. Pull actuals: Cost Management actuals (subscription-scope query or export). Negotiated prices need the billing account in the calculator licensing program..
3. Group spend by service, region, tag, and SKU. Reconcile against estimates where they exist.
4. Flag anomalies, idle resources, and commitment gaps (reservations, savings plans, committed use).
5. Report variance with sources per number. Separate observed spend from inferred allocation.

## Fill sources

- Azure Cost Management actuals (subscription scope query and export)
- Pricing calculator licensing program section (MCA/EA negotiated prices): https://learn.microsoft.com/en-us/azure/cost-management-billing/costs/pricing-calculator
- Microsoft azure-skills `azure-cost` plugin (cost-estimation, cost-analysis, cost-governance, cost-optimization) — pattern reference only
- Microsoft azure-skills `azure-advisor-cost-optimization` — pattern reference only

## Guardrails

- Label every input observed, assumed, or NOT VERIFIABLE. An exact total with unknown SKU, instances, or usage is a failed run.
- Read-only by default. Issue creation and any mutation need explicit approval.
- Evidence per claim: command, output excerpt, and source path or API response.
- Reference repos are pattern sources only. Protocol text here stays original.
