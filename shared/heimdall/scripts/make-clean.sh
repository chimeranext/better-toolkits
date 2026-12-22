#!/usr/bin/env bash
# Destructive by name: removes local build artifacts only.
set -euo pipefail
if [[ "${1:-}" == "--help" || "${1:-}" == "-h" ]]; then
  echo "Usage: make-clean.sh [--help]  # remove local node_modules and dist (destructive)"
  exit 0
fi
cd "$(dirname "$0")/.."
rm -rf node_modules dist
