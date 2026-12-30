#!/usr/bin/env bash
set -euo pipefail
if [[ "${1:-}" == "--help" || "${1:-}" == "-h" ]]; then
  echo "Usage: make-review-pr.sh [--help]  # review PR N=<number> (POST=1 posts)"
  exit 0
fi
cd "$(dirname "$0")/.."
export REVIEWER_PROVIDER=nim-kimi
: "${N:?set N=<pr number>}"
args=(pr "$N")
if [[ -n "${POST:-}" ]]; then args+=(--post); fi
bun run src/cli/review.ts "${args[@]}"
