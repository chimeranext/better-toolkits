#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
export REVIEWER_PROVIDER=nim-kimi
args=(diff)
if [[ -n "${BASE:-}" ]]; then args+=(--base "$BASE"); fi
bun run src/cli/review.ts "${args[@]}"
