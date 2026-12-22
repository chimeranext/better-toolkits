#!/usr/bin/env bash
set -euo pipefail
if [[ "${1:-}" == "--help" || "${1:-}" == "-h" ]]; then
  echo "Usage: scripts/make-local-propose.sh [--help]  # Part L phase 3: review proposed diffs (HITL)"
  exit 0
fi
echo "[Part L][phase 3] propose — revisa los diffs propuestos (HITL)"
