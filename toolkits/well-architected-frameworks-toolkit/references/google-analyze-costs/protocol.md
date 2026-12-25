# google-analyze-costs — protocol (stub)

Status: executable. Vendored CLI audit script adapted from lapc506/personal-runbooks-portfolio (commit 83964ac1); Workspace pooled-quota section added 2026-12-14 from live cleanup evidence.

## Scope (to fill)

- Provider: Google Cloud
- Verb: analyze (actual spend)
- Boundary: read-only assessment. No workload mutation.

## Procedure outline (to fill)

1. Confirm billing-account read access first. No access means NOT VERIFIABLE for actuals.
2. Pull actuals: Billing export to BigQuery for line-item actuals. Contract prices come from the account Pricing API with billing permissions..
3. Group spend by service, region, tag, and SKU. Reconcile against estimates where they exist.
4. Flag anomalies, idle resources, and commitment gaps (reservations, savings plans, committed use).
5. Report variance with sources per number. Separate observed spend from inferred allocation.

## CLI audit script (vendored runbook)

Script: `scripts/gcp-cost-audit.sh` (this folder), adapted from
lapc506/personal-runbooks-portfolio commit 83964ac1 (2026-05-20).

Run: `bash scripts/gcp-cost-audit.sh <PROJECT_ID>` (or set
`GCP_PROJECT`). The project is required and passed explicitly to
every call; the `gcloud` config default project is never assumed.
Auth preflight prints the active account and exits 2 when none.

Coverage: Recommender cost, machine-type (idle VM), and CUD
recommendations; stopped VMs; unattached persistent disks; reserved
static IPs; billing-account accessibility probe.

Frontier: Recommender needs `recommender.googleapis.com` enabled and
24-48 h of resource history. Billing access is a separate permission
from project read. Every command is read-only.

## Google Workspace pooled quota (Gmail / Drive / Photos)

Observable frontier: the personal quota pools Gmail, Drive, and
Photos. CLI/API evidence covers Gmail and Drive. Photos has no audit
API in this toolkit, so the account storage page is ground truth for
the category split — record Drive / Gmail / Photos / Other amounts
from it before concluding anything. Never infer the split from one
surface alone.

1. **Gmail census (paced).** Exact counts per size bucket with
   `in:anywhere larger:5M|2M|1M|500K|250K|100K|50K|10K` and
   `in:anywhere smaller:10K`, paging message lists only
   (5 quota units per page). Then metadata: full pass over the
   >500K set, stride samples below. Bucket estimate =
   sample average size × bucket count. Use the
   `google-multi-workspace` MCP `gmail_search_summary`, which paces
   calls under the 6,000 units/min/user budget
   (list=5, metadata get=20) with exponential backoff on quota errors.
2. **Drive largest files.** Sort the MCP Drive listing (rclone `ls`
   sizes) client-side. `gwscli drive search_files` cannot order by
   `quotaBytesUsed` — see shared skill `gdrive-recipe-find-large-files`.
3. **Trash and spam count.** Audit `in:trash` and `in:spam` sizes:
   trashed mail still consumes quota until Trash is emptied.
4. **Remediation gate.** The owner approves exact id batches first.
   Trash is reversible for 30 days; quota frees only when Trash is
   emptied. Label + archive (`gmail_label_messages`) organizes
   without freeing space. Re-run the same queries to verify.

Worked evidence (2026-12-14): a full mailbox of ~19,300 messages
(including trash/spam) totaled ~0.7 GB. The >1M pool was 51 messages
/ 283 MB. The dominant consumer sat outside Gmail. A mail-only
cleanup would have chased the wrong surface.

## Fill sources

- Cloud Billing export to BigQuery (standard and detailed export)
- Account Pricing API contract prices (billingAccounts.skus.price, needs billing permissions)
- Active Assist recommendations: https://docs.cloud.google.com/recommender/docs/whatis-activeassist
- Google skills `google-cloud-waf-*` pillar set (Apache-2.0) — pattern reference only
- Google skills `gke-cost-analysis` and `cloud-logging-finops` — pattern reference only

## Guardrails

- Label every input observed, assumed, or NOT VERIFIABLE. An exact total with unknown SKU, instances, or usage is a failed run.
- Read-only by default. Issue creation and any mutation need explicit approval.
- Evidence per claim: command, output excerpt, and source path or API response.
- Reference repos are pattern sources only. Protocol text here stays original.
