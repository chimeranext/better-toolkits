#!/usr/bin/env bash
set -euo pipefail
if [[ "${1:-}" == "--help" || "${1:-}" == "-h" ]]; then
  echo "Usage: make-dry-run-fixture.sh [--help]  # dry-run Mode A fixture (needs NVIDIA_API_KEY)"
  exit 0
fi
cd "$(dirname "$0")/.."
export REVIEWER_PROVIDER=nim-kimi
bun run scripts/dry-run-fixture.ts
