#!/usr/bin/env bash
set -euo pipefail
if [[ "${1:-}" == "--help" || "${1:-}" == "-h" ]]; then
  echo "Usage: make-dry-run-pr.sh [--help]  # dry-run Mode B PR (URL=https://github.com/o/r/pull/N)"
  exit 0
fi
cd "$(dirname "$0")/.."
export REVIEWER_PROVIDER=nim-kimi
: "${URL:?set URL=https://github.com/o/r/pull/N}"
bun run scripts/dry-run-pr.ts "$URL"
