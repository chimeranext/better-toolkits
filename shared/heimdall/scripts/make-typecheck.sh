#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
bun x tsc --noEmit
