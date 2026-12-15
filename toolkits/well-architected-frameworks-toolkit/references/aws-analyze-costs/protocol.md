# aws-analyze-costs — protocol (stub)

Status: executable. Vendored CLI audit script adapted from lapc506/personal-runbooks-portfolio (commit 83964ac1).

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

## CLI audit script (vendored runbook)

Script: `scripts/aws-cost-audit.sh` (this folder), adapted from
lapc506/personal-runbooks-portfolio commit 83964ac1 (2026-05-20).

Run: `bash scripts/aws-cost-audit.sh [profile]` — profile defaults to
`$AWS_PROFILE` or `default`. Auth preflight uses STS; without
credentials the script exits 2 with the login hint.

Coverage: Well-Architected Tool cost-pillar answers per workload,
Trusted Advisor cost checks, Cost Explorer last 30 days by service,
stopped EC2 instances, available EBS volumes, unassociated Elastic IPs.

Frontier: Trusted Advisor cost checks need a Business or Enterprise
support plan. Cost Explorer needs billing permissions and ~24 h of
billing data. WA Tool answers need a workload created first. Every
command is read-only.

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
