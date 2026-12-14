#!/usr/bin/env bash
# restrictions-check-ready-to-review-mergeable.sh — enforce /ready-to-review-mergeable SSOT (generic, no hardcoded issue ID)
# If any pending step tries to jump ahead, this exits with error.

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
RESTRICTIONS_JSON="$SCRIPT_DIR/restrictions-ready-to-review-mergeable.json"

VERIFIED_PASSES="§1 §2 §2b-testing §2b-security §2b-governance §2b-liveness §2c §3a"
PENDING="§3b §3c"
BLOCKED="§5"

if [ -f "$RESTRICTIONS_JSON" ]; then
  echo "RESTRICTION ENFORCED (restrictions-ready-to-review-mergeable.json active):"
  SCHEMA="toolkits/make-no-mistakes-toolkit/references/ready-to-review-mergeable/restrictions.schema.json"
  if [ -f "${SCHEMA}" ]; then
    python3 -c "
import json, sys
try:
    import jsonschema
except ImportError:
    print('  schema check: jsonschema module not installed — structural validation skipped (evidence-only)')
    sys.exit(0)
data = json.load(open('$RESTRICTIONS_JSON'))
schema = json.load(open('${SCHEMA}'))
jsonschema.validate(data, schema)
print('  schema check: PASS (${SCHEMA})')
" || exit 1
  else
    echo "  schema check: MISSING ${SCHEMA}"
    exit 1
  fi
  python3 -c "
import json, sys
r=json.load(open('$RESTRICTIONS_JSON'))
for s,v in r['verified_states'].items():
    print(f'  {s}: {v}')
if 'PENDING' in r['verified_states'].values():
    sys.exit(1)
"
  echo "SKIP BLOCKED — pending steps remain before next phase."
else
  echo "RESTRICTION FILE MISSING — cannot verify step order."
  exit 1
fi
