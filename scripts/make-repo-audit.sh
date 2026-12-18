#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"
REPO="${REPO:-$(gh repo view --json nameWithOwner -q .nameWithOwner 2>/tmp/mfs-gh-repo.err || true)}"
if [[ -z "${REPO:-}" ]]; then
  echo "define REPO=owner/repo (o necesitas gh)" >&2
  cat /tmp/mfs-gh-repo.err >&2 || true
  exit 1
fi
echo "[Part R] audit GGT (read-only) — repo ${REPO}"
bash shared/bootstrap/scripts/audit-repo-gitflow.sh --repo "$REPO"
