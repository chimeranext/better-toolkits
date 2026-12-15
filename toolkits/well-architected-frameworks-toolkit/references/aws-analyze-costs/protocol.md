# aws-analyze-costs — protocol (stub)

Status: stub scaffold. Fill this protocol from the sources below before treating it as a procedure.

## Scope (to fill)

- Provider: AWS
- Verb: analyze (actual spend)
- Boundary: read-only assessment. No workload mutation.

## Procedure outline (to fill)

1. Confirm billing-account read access first. No access means NOT VERIFIABLE for actuals.
2. Pull actuals: Cost and Usage Report export to S3 queried with Athena, plus Cost Explorer API for governed totals..
3. Group spend by service, region, tag, and SKU. Reconcile against estimates where they exist.
4. Flag anomalies, idle resources, and commitment gaps (reservations, savings plans, committed use).
5. Report variance with sources per number. Separate observed spend from inferred allocation.

## Fill sources

- AWS Cost and Usage Report (CUR) export to S3, query with Athena
- AWS Cost Explorer API and anomaly detection monitors
- AWS agent-toolkit-for-aws `aws-well-architected-review` (Apache-2.0) — pattern reference only
- AWS agent-toolkit-for-aws `aws-billing-and-cost-management` and `estimating-aws-workload-costs` — pattern reference only

## Guardrails

- Label every input observed, assumed, or NOT VERIFIABLE. An exact total with unknown SKU, instances, or usage is a failed run.
- Read-only by default. Issue creation and any mutation need explicit approval.
- Evidence per claim: command, output excerpt, and source path or API response.
- Reference repos are pattern sources only. Protocol text here stays original.
