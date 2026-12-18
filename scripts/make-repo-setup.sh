#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"
./scripts/make-repo-audit.sh
echo "[Part R] provisioning de protección (ruleset/GGT/CODEOWNERS) — requiere admin"
bash shared/bootstrap/scripts/make-prompt.sh "aplicar políticas REPO (admin)"
bash toolkits/assurance-toolkit/scripts/assurance-repo-setup/ensure-rule-set.sh
bash toolkits/assurance-toolkit/scripts/assurance-repo-setup/ensure-audit-repo.sh
