#!/usr/bin/env bash
# Adapted from lapc506/personal-runbooks-portfolio
# cross-platform/Multi_Cloud_Cost_Optimization_Audit/gcp-cost-audit.sh
# (commit 83964ac1, 2026-05-20; see upstream LICENSE).
# Toolkit changes: project is REQUIRED as $1 or $GCP_PROJECT and is
# passed explicitly to every call (the original silently used the
# gcloud config default project for compute-scope queries); auth
# preflight; no discarded stderr streams (errors stay visible).
# Read-only: every command below only lists or describes resources.
set -euo pipefail

PROJECT="${1:-${GCP_PROJECT:-}}"
if [[ -z "$PROJECT" ]]; then
    echo "Usage: $0 <PROJECT_ID>   (or set GCP_PROJECT)" >&2
    echo "Explicit project is required; the gcloud config default is never assumed." >&2
    exit 2
fi

echo "=== GCP Cost Optimization Audit ==="
echo ""

ACTIVE_ACCOUNT=$(gcloud auth list --filter=status:ACTIVE --format="value(account)" || true)
if [[ -z "$ACTIVE_ACCOUNT" ]]; then
    echo "[AUTH] No active gcloud account. Run 'gcloud auth login' first, then retry." >&2
    exit 2
fi
echo "Active account: $ACTIVE_ACCOUNT"
echo "Project (explicit): $PROJECT"
echo ""

# ── 1. Recommender — Cost recommendations ─────────────────────────────────
echo ">>> Recommender — Cost Optimization"
gcloud recommender recommendations list \
    --recommender=google.cloudcost.Recommender \
    --project="$PROJECT" \
    --format="table(name, description, primaryImpact.severity, stateInfo.state)" || echo "(Recommender API not enabled or no recommendations — enable recommender.googleapis.com if needed)"
echo ""

# ── 2. Recommender — Idle VM recommendations ──────────────────────────────
echo ">>> Recommender — Idle / Underutilized VMs"
gcloud recommender recommendations list \
    --recommender=google.compute.instance.MachineTypeRecommender \
    --project="$PROJECT" \
    --format="table(name, description, primaryImpact.severity, stateInfo.state)" || echo "(no VM machine-type recommendations)"
echo ""

# ── 3. Recommender — Commit (CUD) recommendations ─────────────────────────
echo ">>> Recommender — Commit (CUD)"
gcloud recommender recommendations list \
    --recommender=google.compute.commitment.UsageCommitmentRecommender \
    --project="$PROJECT" \
    --format="table(name, description, primaryImpact.severity, stateInfo.state)" || echo "(no CUD recommendations)"
echo ""

# ── 4. Stopped VM instances ───────────────────────────────────────────────
echo ">>> Stopped VM Instances"
gcloud compute instances list --project="$PROJECT" --filter="status:terminated OR status:stopped" \
    --format="table(name, zone, status, machineType)" || true
echo ""

# ── 5. Unattached persistent disks ────────────────────────────────────────
echo ">>> Unattached Persistent Disks"
gcloud compute disks list --project="$PROJECT" --filter="-users:*" \
    --format="table(name, zone, sizeGb, type)" || true
echo ""

# ── 6. Unused static external IPs ─────────────────────────────────────────
echo ">>> Unused Static External IPs"
gcloud compute addresses list --project="$PROJECT" --filter="status:RESERVED" \
    --format="table(name, region, address, status)" || true
echo ""

# ── 7. Billing (if billing account accessible) ────────────────────────────
echo ">>> Billing Account"
BILLING_ACCT=$(gcloud billing accounts list --format="value(name)" --limit=1 || true)
if [[ -n "$BILLING_ACCT" && "$BILLING_ACCT" != *"Permission"* ]]; then
    echo "Billing account: $BILLING_ACCT"
    gcloud billing accounts describe "$BILLING_ACCT" --format="table(displayName, open, masterBillingAccount)" || true
else
    echo "(No billing account accessible with current credentials — billing access is a separate permission from project read)"
fi
echo ""

echo "=== GCP audit complete ==="
