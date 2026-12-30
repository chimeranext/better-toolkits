#!/usr/bin/env bash
set -euo pipefail
if [[ "${1:-}" == "--help" || "${1:-}" == "-h" ]]; then
  echo "Usage: scripts/make-local-audit.sh [--help]  # Part L phase 2: read-only audit (HARNESS=...)"
  exit 0
fi
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"
HARNESS="${HARNESS:-}"
echo "[Part L][phase 2] audit (read-only)"
node shared/bootstrap/cli/bin/better-toolkits.js setup --phases audit --harness "$HARNESS"
