#!/usr/bin/env bash
# Hermetic contract test for install-pi.sh.
# Run: bash apps/web/public/tests/install-pi.test.sh
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../../../.." && pwd)"
SCRIPT="${ROOT}/apps/web/public/install-pi.sh"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

PASS=0
FAIL=0
ok() { echo "PASS: $1"; PASS=$((PASS + 1)); }
bad() { echo "FAIL: $1"; FAIL=$((FAIL + 1)); }

mkdir -p "$TMP/bin" "$TMP/bin-nopi" "$TMP/home"
printf '#!/bin/sh\nexit 0\n' > "$TMP/bin/pi"
printf '#!/bin/sh\nexit 1\n' > "$TMP/bin/curl"
printf '#!/bin/sh\nexit 1\n' > "$TMP/bin/npx"
chmod +x "$TMP/bin/pi" "$TMP/bin/curl" "$TMP/bin/npx"
MCP_JSON="$TMP/home/.pi/agent/mcp.json"

# 1. Fail closed without pi.
rc=0
HOME="$TMP/home" PATH="$TMP/bin-nopi:/usr/bin:/bin" bash "$SCRIPT" > "$TMP/nopi.log" 2>&1 || rc=$?
if [ "$rc" -ne 0 ] && grep -q "pi not found" "$TMP/nopi.log"; then
  ok "fails closed without pi"
else
  bad "expected non-zero and a pi-not-found message (rc=$rc)"
fi
if [ ! -f "$MCP_JSON" ]; then ok "no mcp.json written without pi"; else bad "mcp.json written without pi"; fi

# 2. Registers seven servers in Pi shape.
if HOME="$TMP/home" PATH="$TMP/bin:/usr/bin:/bin" bash "$SCRIPT" > "$TMP/run1.log" 2>&1; then
  ok "exit 0 with pi present"
else
  bad "expected exit 0 with pi present"
fi
if python3 - "$MCP_JSON" <<'PY'
import json
import sys

d = json.load(open(sys.argv[1]))
s = d["mcpServers"]
assert d["$schema"] == "https://pi.dev/schemas/mcp.schema.json"
assert len(s) == 7, len(s)
n = s["notion-multi-workspace"]
assert isinstance(n["command"], str)
assert isinstance(n["args"], list)
assert n["env"]["NOTION_API_KEY"] == "${NOTION_API_KEY}"
PY
then
  ok "seven servers, string command, args, \${ENV} shape"
else
  bad "mcp.json shape mismatch"
fi

# 3. Idempotent second run.
HOME="$TMP/home" PATH="$TMP/bin:/usr/bin:/bin" bash "$SCRIPT" > "$TMP/run2.log" 2>&1
count=$(python3 -c "import json; print(len(json.load(open('$MCP_JSON'))['mcpServers']))")
if [ "$count" -eq 7 ]; then ok "idempotent (7 servers after second run)"; else bad "expected 7 after second run, got $count"; fi

echo "summary: $PASS passed, $FAIL failed"
[ "$FAIL" -eq 0 ]
