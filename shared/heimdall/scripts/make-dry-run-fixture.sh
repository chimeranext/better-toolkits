#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
export REVIEWER_PROVIDER=nim-kimi
bun run scripts/dry-run-fixture.ts
