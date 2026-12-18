#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
export REVIEWER_PROVIDER=nim-kimi
: "${N:?set N=<pr number>}"
args=(pr "$N")
if [[ -n "${POST:-}" ]]; then args+=(--post); fi
bun run src/cli/review.ts "${args[@]}"
