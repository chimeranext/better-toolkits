#!/usr/bin/env bash
set -euo pipefail
if [[ "${1:-}" == "--help" || "${1:-}" == "-h" ]]; then
  echo "Usage: make-review-ci.sh [--help]  # run review:ci entrypoint"
  exit 0
fi
cd "$(dirname "$0")/.."
bun run review:ci
