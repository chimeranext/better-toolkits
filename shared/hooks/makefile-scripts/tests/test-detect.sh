#!/usr/bin/env bash
# Allow/deny matrix for hooks/makefile-scripts/detect.py
set -euo pipefail
DIR="$(cd "$(dirname "$0")/.." && pwd)"
DETECT="$DIR/detect.py"
pass=0
fail=0
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

expect_deny_line() {
  local line="$1"
  if python3 "$DETECT" --line "$line" >/tmp/mnm-mfs-out.txt 2>&1; then
    echo "FAIL expect deny: $line"
    fail=$((fail + 1))
  else
    pass=$((pass + 1))
  fi
}

expect_allow_line() {
  local line="$1"
  if python3 "$DETECT" --line "$line" >/tmp/mnm-mfs-out.txt 2>&1; then
    pass=$((pass + 1))
  else
    echo "FAIL expect allow: $line"
    cat /tmp/mnm-mfs-out.txt
    fail=$((fail + 1))
  fi
}

# Deny: inline recipes
expect_deny_line $'\tdocker compose up -d'
expect_deny_line $'\tpnpm install'
expect_deny_line $'\techo hello'
expect_deny_line $'\tflock /tmp/x ./scripts/foo.sh'
expect_deny_line $'\t$(MAKE) -C ../other up'
expect_deny_line $'\t@echo OBSERVED'

# Allow: script invocations
expect_allow_line $'\t./scripts/foo.sh'
expect_allow_line $'\t@./scripts/foo.sh'
expect_allow_line $'\tbash scripts/foo.sh --flag'
expect_allow_line $'\tbash shared/bootstrap/scripts/make-prompt.sh'
expect_allow_line $'\t./shared/bootstrap/scripts/audit-repo-gitflow.sh --repo x/y'

# File audit
cat >"$TMP/Makefile" <<'EOF'
.PHONY: good bad
good:
	./scripts/ok.sh
bad:
	docker compose up -d
EOF
if python3 "$DETECT" --makefile "$TMP/Makefile" >/tmp/mnm-mfs-file.txt 2>&1; then
  echo "FAIL expect deny makefile with inline recipe"
  fail=$((fail + 1))
else
  pass=$((pass + 1))
fi

cat >"$TMP/Makefile.ok" <<'EOF'
.PHONY: good
good:
	./scripts/ok.sh
EOF
if python3 "$DETECT" --makefile "$TMP/Makefile.ok" >/tmp/mnm-mfs-ok.txt 2>&1; then
  pass=$((pass + 1))
else
  echo "FAIL expect allow thin makefile"
  cat /tmp/mnm-mfs-ok.txt
  fail=$((fail + 1))
fi

echo "pass=$pass fail=$fail"
[[ "$fail" -eq 0 ]]
