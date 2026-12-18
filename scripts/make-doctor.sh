#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"
node shared/bootstrap/cli/bin/better-toolkits.js doctor
