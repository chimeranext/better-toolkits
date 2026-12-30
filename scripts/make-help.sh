#!/usr/bin/env bash
# Idempotent: print Make target help for /toolkits-initial-setup wrappers.
set -euo pipefail
if [[ "${1:-}" == "--help" || "${1:-}" == "-h" ]]; then
  echo "Usage: scripts/make-help.sh [--help]  # list Make targets"
  exit 0
fi
echo "LOCAL (Part L): setup, local-detect, local-audit, local-propose, local-install, local-verify, doctor"
echo "REPO (Part R): repo-audit (read-only), repo-setup (requiere admin y gh)"
