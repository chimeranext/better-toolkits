#!/usr/bin/env bash
set -euo pipefail
if [[ "${1:-}" == "--help" || "${1:-}" == "-h" ]]; then
  echo "Usage: make-install.sh [--help]  # bun install"
  exit 0
fi
cd "$(dirname "$0")/.."
bun install
