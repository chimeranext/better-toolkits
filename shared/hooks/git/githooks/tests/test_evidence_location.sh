#!/usr/bin/env bash
# Sandbox tests for check-evidence-location.sh (staged + tracked modes).
set -u

CHECK="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)/check-evidence-location.sh"
PASS=0
FAIL=0

say_ok() { echo "ok  - $1"; }
say_fail() { echo "FAIL - $1"; }

check() {
  local dir="$1" mode="$2" expected="$3" desc="$4" got
  if [ "$mode" = "tracked" ]; then
    ( cd "$dir" && bash "$CHECK" --tracked > /tmp/opencode/evidence-loc-test.log 2>&1 )
  else
    ( cd "$dir" && bash "$CHECK" > /tmp/opencode/evidence-loc-test.log 2>&1 )
  fi
  got=$?
  if [ "$got" -eq "$expected" ]; then
    PASS=$((PASS + 1)); say_ok "$desc (exit $got)"
  else
    FAIL=$((FAIL + 1)); say_fail "$desc (expected $expected, got $got)"
    cat /tmp/opencode/evidence-loc-test.log
  fi
}

SB="$(mktemp -d)"
trap 'rm -rf "$SB"' EXIT
git init -q -b dev "$SB/repo"
git -C "$SB/repo" config user.email t@example.com
git -C "$SB/repo" config user.name test
printf 'base\n' > "$SB/repo/readme.md"
git -C "$SB/repo" add readme.md
git -C "$SB/repo" commit -qm initial

printf '# ev\n' > "$SB/repo/evidence-root.md"
git -C "$SB/repo" add evidence-root.md
check "$SB/repo" staged 1 "staged root evidence refused"
git -C "$SB/repo" rm -q --cached evidence-root.md
rm "$SB/repo/evidence-root.md"

mkdir -p "$SB/repo/openspec/changes/x/evidence"
printf '# ev\n' > "$SB/repo/openspec/changes/x/evidence/evidence-ok.md"
git -C "$SB/repo" add openspec/changes/x/evidence/evidence-ok.md
check "$SB/repo" staged 0 "staged change evidence allowed"
git -C "$SB/repo" commit -qm evidence
check "$SB/repo" tracked 0 "tracked change evidence allowed"

printf '# ev\n' > "$SB/repo/evidence-tracked.md"
git -C "$SB/repo" add evidence-tracked.md
git -C "$SB/repo" commit -qm bad-evidence
check "$SB/repo" tracked 1 "tracked root evidence refused"

echo
echo "== total: $((PASS + FAIL)) (ok $PASS, fail $FAIL) =="
[ "$FAIL" -eq 0 ]
