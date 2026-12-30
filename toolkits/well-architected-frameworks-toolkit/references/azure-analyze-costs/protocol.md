# azure-analyze-costs — protocol (stub)

Status: executable. Vendored CLI audit script adapted from lapc506/personal-runbooks-portfolio (commit 83964ac1).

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

## CLI audit script (vendored runbook)

Script: `scripts/azure-cost-audit.sh` (this folder), adapted from
lapc506/personal-runbooks-portfolio commit 83964ac1 (2026-05-20).

Run: `bash scripts/azure-cost-audit.sh [subscription]` — without the
argument the session default subscription is printed and used. Auth
preflight (`az account show`) exits 2 with the login hint when absent.
The Azure CLI `resource-graph` extension is installed locally when
missing (local CLI state only, no cloud mutation).

Coverage: Advisor Cost recommendations, unattached managed disks,
unassigned public IPs, stopped/deallocated VMs, older-SKU VMs,
Consumption top 20 (last 30 days).

Frontier: Resource Graph needs the `resource-graph` extension.
Consumption and Advisor cost data need Cost Management Reader —
separate from plain Reader. Every cloud call is read-only.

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
