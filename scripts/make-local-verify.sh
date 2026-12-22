#!/usr/bin/env bash
set -euo pipefail
if [[ "${1:-}" == "--help" || "${1:-}" == "-h" ]]; then
  echo "Usage: scripts/make-local-verify.sh [--help]  # Part L phase 6: verify (HARNESS=...)"
  exit 0
fi
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"
HARNESS="${HARNESS:-}"
echo "[Part L][phase 6] verify"
node shared/bootstrap/cli/bin/better-toolkits.js setup --phases verify --harness "$HARNESS"
