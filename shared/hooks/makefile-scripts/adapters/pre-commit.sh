#!/usr/bin/env bash
# Pre-commit / CLI adapter for the MfS detector.
# Opt-out: MNM_DISABLE_MAKEFILE_SCRIPTS_HOOK=1
set -euo pipefail
if [ "${MNM_DISABLE_MAKEFILE_SCRIPTS_HOOK:-0}" = "1" ]; then
  exit 0
fi
HERE="$(cd "$(dirname "$0")" && pwd)"
exec python3 "$HERE/../detect.py" --root .
