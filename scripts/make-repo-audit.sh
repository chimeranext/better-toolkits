#!/usr/bin/env bash
set -euo pipefail
if [[ "${1:-}" == "--help" || "${1:-}" == "-h" ]]; then
  echo "Usage: scripts/make-repo-audit.sh [--help]  # Part R: read-only GGT audit (REPO=owner/repo)"
  exit 0
fi
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"
REPO="${REPO:-}"
if [[ -z "$REPO" ]]; then
  REPO="$(gh repo view --json nameWithOwner -q .nameWithOwner || true)"
fi
if [[ -z "$REPO" ]]; then
  echo "define REPO=owner/repo (o necesitas gh)" >&2
  exit 1
fi
echo "[Part R] audit GGT (read-only) — repo ${REPO}"
bash shared/bootstrap/scripts/audit-repo-gitflow.sh --repo "$REPO"
