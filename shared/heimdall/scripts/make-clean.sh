#!/usr/bin/env bash
# Destructive by name: removes local build artifacts only.
set -euo pipefail
cd "$(dirname "$0")/.."
rm -rf node_modules dist
