#!/usr/bin/env bash
# Idempotent: print Make target help for /toolkits-initial-setup wrappers.
set -euo pipefail
echo "LOCAL (Part L): setup, local-detect, local-audit, local-propose, local-install, local-verify, doctor"
echo "REPO (Part R): repo-audit (read-only), repo-setup (requiere admin y gh)"
