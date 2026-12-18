#!/usr/bin/env bash
set -euo pipefail
if [[ "${1:-}" == "--help" || "${1:-}" == "-h" ]]; then
  echo "Usage: make-test.sh [--help]  # bun test"
  exit 0
fi
cd "$(dirname "$0")/.."
bun test
