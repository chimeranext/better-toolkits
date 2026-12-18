#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"
HARNESS="${HARNESS:-}"
echo "[Part L][phase 1] detectar harnesses (HARNESS='${HARNESS}')"
if [[ -n "$HARNESS" ]]; then
  echo "  harness fijado: ${HARNESS}"
else
  echo "  auto-detección: la hace el CLI en audit/install"
fi
