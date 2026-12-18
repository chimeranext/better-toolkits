#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
export REVIEWER_PROVIDER=nim-kimi
: "${URL:?set URL=https://github.com/o/r/pull/N}"
bun run scripts/dry-run-pr.ts "$URL"
