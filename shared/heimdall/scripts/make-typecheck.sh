#!/usr/bin/env bash
set -euo pipefail
if [[ "${1:-}" == "--help" || "${1:-}" == "-h" ]]; then
  echo "Usage: make-typecheck.sh [--help]  # bun x tsc --noEmit"
  exit 0
fi
cd "$(dirname "$0")/.."
bun x tsc --noEmit
