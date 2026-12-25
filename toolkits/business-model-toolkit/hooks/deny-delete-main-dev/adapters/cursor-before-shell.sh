#!/usr/bin/env bash
# Cursor beforeShellExecution adapter — JSON permission deny/allow on stdin/stdout.
# Denies deletion of main/dev and merges whose PR head is main/dev.
# Fail-closed: missing detector or unparsable payload denies.
set -u

HOOK_DIR="$(cd "$(dirname "$0")/.." && pwd)"
DETECT="$HOOK_DIR/detect.py"
input="$(cat)"
PYBIN="$(command -v python3)" || PYBIN=""

if [ -z "$PYBIN" ] || [ ! -f "$DETECT" ]; then
  printf '%s\n' '{"permission":"deny","user_message":"deny-delete-main-dev: python3 or detect.py missing; refusing to run an unchecked shell command.","agent_message":"deny-delete-main-dev: python3 or detect.py missing; refusing to run an unchecked shell command."}'
  exit 0
fi

"$PYBIN" - "$DETECT" "$input" <<'PY'
import json, subprocess, sys

detect, raw = sys.argv[1], sys.argv[2]
try:
    data = json.loads(raw)
except json.JSONDecodeError:
    msg = "deny-delete-main-dev: hook payload is not JSON; refusing commands that could delete main/dev."
    print(json.dumps({"permission": "deny", "user_message": msg, "agent_message": msg}))
    raise SystemExit(0)

command = data.get("command") or ""
if not isinstance(command, str) or not command.strip():
    print(json.dumps({"permission": "allow"}))
    raise SystemExit(0)

proc = subprocess.run(
    [sys.executable, detect, "--command", command],
    capture_output=True,
    text=True,
)

if proc.returncode == 0:
    print(json.dumps({"permission": "allow"}))
    raise SystemExit(0)

msg = (proc.stderr or proc.stdout or "Blocked: main/dev cannot be deleted.").strip()
print(json.dumps({
    "permission": "deny",
    "user_message": msg,
    "agent_message": msg,
}))
PY
