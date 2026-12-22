#!/usr/bin/env bash
set -euo pipefail
if [[ "${1:-}" == "--help" || "${1:-}" == "-h" ]]; then
  echo "Usage: scripts/make-local-detect.sh [--help]  # Part L phase 1: show harness detection (HARNESS=...)"
  exit 0
fi
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"
HARNESS="${HARNESS:-}"
echo "[Part L][phase 1] detectar harnesses (HARNESS='${HARNESS}')"
if [[ -n "$HARNESS" ]]; then
  echo "  harness fijado: ${HARNESS}"
else
  echo "  auto-detección: la hace el CLI en audit/install"
fi
