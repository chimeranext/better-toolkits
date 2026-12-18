#!/usr/bin/env bash
set -euo pipefail
if [[ "${1:-}" == "--help" || "${1:-}" == "-h" ]]; then
  echo "Usage: make-review-diff.sh [--help]  # review local branch diff (BASE=ref)"
  exit 0
fi
cd "$(dirname "$0")/.."
export REVIEWER_PROVIDER=nim-kimi
args=(diff)
if [[ -n "${BASE:-}" ]]; then args+=(--base "$BASE"); fi
bun run src/cli/review.ts "${args[@]}"
