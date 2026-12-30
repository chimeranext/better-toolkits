#!/usr/bin/env bash
# Chain Part L phases with HITL prompt between each (idempotent re-entry per phase).
set -euo pipefail
if [[ "${1:-}" == "--help" || "${1:-}" == "-h" ]]; then
  echo "Usage: scripts/make-setup.sh [--help]  # chain Part L phases with a HITL prompt"
  exit 0
fi
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"
for ph in detect audit propose install verify; do
  "./scripts/make-local-${ph}.sh" || exit 1
  if [[ "$ph" != "verify" ]]; then
    bash shared/bootstrap/scripts/make-prompt.sh "tras fase $ph" || exit 1
  fi
done
echo "bootstrap LOCAL completo"
