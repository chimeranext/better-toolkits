#!/usr/bin/env bash
# Hermetic contract test for install-pi.sh.
# Run: bash apps/web/public/tests/install-pi.test.sh
set -uo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../../../.." && pwd)"
SCRIPT="${ROOT}/apps/web/public/install-pi.sh"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

PASS=0
FAIL=0
ok() { echo "PASS: $1"; PASS=$((PASS + 1)); }
bad() { echo "FAIL: $1"; FAIL=$((FAIL + 1)); }

mkdir -p "$TMP/bin" "$TMP/home"
printf '#!/bin/sh\nexit 0\n' > "$TMP/bin/pi"
printf '#!/bin/sh\nexit 1\n' > "$TMP/bin/curl"
printf '#!/bin/sh\nexit 1\n' > "$TMP/bin/npx"
chmod +x "$TMP/bin/pi" "$TMP/bin/curl" "$TMP/bin/npx"
MCP_JSON="$TMP/home/.pi/agent/mcp.json"

# 1. Fail closed without pi.
mkdir -p "$TMP/bin-nopi"
HOME="$TMP/home" PATH="$TMP/bin-nopi:/usr/bin:/bin" bash "$SCRIPT" > "$TMP/nopi.log" 2>&1
rc=$?
if [ "$rc" -ne 0 ] && grep -q "pi not found" "$TMP/nopi.log"; then ok "fails closed without pi"; else bad "expected non-zero and a pi-not-found message (rc=$rc)"; fi
[ ! -f "$MCP_JSON" ] && ok "no mcp.json written without pi" || bad "mcp.json written without pi"

# 2. Registers seven servers in Pi shape.
HOME="$TMP/home" PATH="$TMP/bin:/usr/bin:/bin" bash "$SCRIPT" > "$TMP/run1.log" 2>&1
rc=$?
[ "$rc" -eq 0 ] && ok "exit 0 with pi present" || bad "expected exit 0 (rc=$rc)"
python3 - "$MCP_JSON" <<'PY'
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
[ $? -eq 0 ] && ok "seven servers, string command, args, \${ENV} shape" || bad "mcp.json shape mismatch"

# 3. Idempotent second run.
HOME="$TMP/home" PATH="$TMP/bin:/usr/bin:/bin" bash "$SCRIPT" > "$TMP/run2.log" 2>&1
count=$(python3 -c "import json; print(len(json.load(open('$MCP_JSON'))['mcpServers']))")
[ "$count" -eq 7 ] && ok "idempotent (7 servers after second run)" || bad "expected 7 after second run, got $count"

echo "summary: $PASS passed, $FAIL failed"
[ "$FAIL" -eq 0 ]
