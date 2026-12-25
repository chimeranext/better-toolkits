#!/usr/bin/env bash
# Claude Code PreToolUse(Bash) adapter — deny deletion of main/dev and merges
# whose PR head is main/dev. Blocking exit: 2. Fail-closed: unparsable payload
# or missing detector also exits 2.
set -u

HOOK_DIR="$(cd "$(dirname "$0")/.." && pwd)"
DETECT="$HOOK_DIR/detect.py"
INPUT_RAW="$(cat)"
PYBIN="$(command -v python3)" || PYBIN=""

if [ -z "$PYBIN" ] || [ ! -f "$DETECT" ]; then
  echo "[deny-delete-main-dev] BLOCKED: python3 or detect.py missing; refusing to run an unchecked command." >&2
  exit 2
fi

CMD="$(printf '%s' "$INPUT_RAW" | "$PYBIN" -c '
import json, sys
try:
    d = json.loads(sys.stdin.read())
except Exception:
    raise SystemExit(3)
if not isinstance(d, dict):
    raise SystemExit(3)
cmd = d.get("tool_input", {}).get("command") if isinstance(d.get("tool_input"), dict) else None
if cmd is None:
    cmd = d.get("command")
if cmd is None:
    print("")
    raise SystemExit(0)
if not isinstance(cmd, str):
    raise SystemExit(3)
print(cmd)
')"
rc=$?

if [ "$rc" -eq 3 ]; then
  echo "[deny-delete-main-dev] BLOCKED: hook payload is not JSON with a shell command; refusing to run an unchecked command." >&2
  exit 2
fi
[ -z "$CMD" ] && exit 0

if ! "$PYBIN" "$DETECT" --command "$CMD"; then
  exit 2
fi
exit 0
