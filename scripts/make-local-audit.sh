#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"
HARNESS="${HARNESS:-}"
echo "[Part L][phase 2] audit (read-only)"
node shared/bootstrap/cli/bin/better-toolkits.js setup --phases audit --harness "$HARNESS"
