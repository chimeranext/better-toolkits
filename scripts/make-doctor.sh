#!/usr/bin/env bash
set -euo pipefail
if [[ "${1:-}" == "--help" || "${1:-}" == "-h" ]]; then
  echo "Usage: scripts/make-doctor.sh [--help]  # run the better-toolkits doctor"
  exit 0
fi
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"
node shared/bootstrap/cli/bin/better-toolkits.js doctor
