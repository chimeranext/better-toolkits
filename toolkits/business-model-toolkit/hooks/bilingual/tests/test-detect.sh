#!/usr/bin/env bash
# Synthetic allow/deny matrix for hooks/bilingual/detect.py
set -euo pipefail
DIR="$(cd "$(dirname "$0")/.." && pwd)"
DETECT="$DIR/detect.py"
FIX="$DIR/tests/fixtures"
LOG_DIR="${HOME}/.seacrets/logs"
mkdir -p "$LOG_DIR"
pass=0
fail=0

expect_allow() {
  local file="$1"
  if python3 "$DETECT" --body-file "$file" >"$LOG_DIR/bib-detect-allow.log" 2>"$LOG_DIR/bib-detect-allow.err"; then
    pass=$((pass + 1))
  else
    echo "FAIL expect allow: $file"
    cat "$LOG_DIR/bib-detect-allow.err"
    fail=$((fail + 1))
  fi
}

expect_deny() {
  local file="$1"
  if python3 "$DETECT" --body-file "$file" >"$LOG_DIR/bib-detect-deny.log" 2>"$LOG_DIR/bib-detect-deny.err"; then
    echo "FAIL expect deny: $file"
    fail=$((fail + 1))
  else
    pass=$((pass + 1))
  fi
}

expect_allow "$FIX/pass-ac-ids.md"
expect_deny "$FIX/fail-ac-legacy-checkbox.md"
expect_deny "$FIX/fail-ac-no-bullet.md"

echo "bilingual detect tests: pass=$pass fail=$fail"
if [ "$fail" -ne 0 ]; then
  exit 1
fi
