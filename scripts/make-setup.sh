#!/usr/bin/env bash
# Chain Part L phases with HITL prompt between each (idempotent re-entry per phase).
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"
PROMPT="bash shared/bootstrap/scripts/make-prompt.sh"
for ph in detect audit propose install verify; do
  "./scripts/make-local-${ph}.sh" || exit 1
  if [[ "$ph" != "verify" ]]; then
    $PROMPT "tras fase $ph" || exit 1
  fi
done
echo "bootstrap LOCAL completo"
