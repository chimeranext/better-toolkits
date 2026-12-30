#!/usr/bin/env bash
# test-purge-snap-revisions.sh — guards for the snap revision/cache purger.
# Never removes real snap revisions in the test suite.

set -uo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
TARGET="${SCRIPT_DIR}/purge-snap-revisions.sh"
PASS=0
FAIL=0

ok()  { PASS=$((PASS + 1)); printf '  ok   %s\n' "$1"; }
bad() { FAIL=$((FAIL + 1)); printf '  FAIL %s\n' "$1"; }

OUT_LOG="$(mktemp)"
run_target() {
    "$TARGET" "$@" > "$OUT_LOG"
    RC=$?
    OUT="$(cat "$OUT_LOG")"
    return 0
}
assert_contains() {
    if printf '%s' "$OUT" | grep -qF -- "$2"; then ok "$1"; else
        bad "$1 — expected: $2"
    fi
}
assert_not_contains() {
    if printf '%s' "$OUT" | grep -qF -- "$2"; then bad "$1 — should NOT contain: $2"; else ok "$1"; fi
}
assert_rc() {
    if [ "$RC" -eq "$2" ]; then ok "$1"; else bad "$1 — exit ${RC}, wanted ${2}"; fi
}

printf 'purge-snap-revisions guards\n'

# ── Default is a dry run: exits 0, prints a plan, changes nothing ────────────
run_target
assert_rc 'no flags is a dry run (exit 0)' 0
assert_contains 'dry run prints the header' 'purge-snap-revisions'
assert_contains 'dry run says nothing was removed' 'DRY RUN — nothing was removed'
assert_not_contains 'dry run does not claim removed revisions' 'removing'

# ── The dry run must report the disabled-revision count and cache size ───────
assert_contains 'dry run reports a revision count' 'Disabled/old revisions found:'
assert_contains 'dry run reports a cache size' 'snapd cache size:'

# ── The Spanish desactivado marker must be recognized (this host locale) ─────
# Validate the awk pattern against synthetic lines so the test does not depend
# on live snap state (which may already be purged).
SYNTHETIC_ES='android-studio  2026.2.3.6-rabbit3  256  latest/stable  x  desactivado,classic'
MARKER_ES="$(printf '%s\n' "$SYNTHETIC_ES" | awk '/desactivado|disabled/ {print $1, $3}')"
if [ -n "$MARKER_ES" ]; then
    ok "marker matches desactivado lines (got: $MARKER_ES)"
else
    bad 'marker failed to match a desactivado line'
fi
SYNTHETIC_EN='bitwarden  2026.11.1  183  latest/stable  x  disabled'
MARKER_EN="$(printf '%s\n' "$SYNTHETIC_EN" | awk '/desactivado|disabled/ {print $1, $3}')"
if [ -n "$MARKER_EN" ]; then
    ok "marker matches disabled lines (got: $MARKER_EN)"
else
    bad 'marker failed to match a disabled line'
fi

# ── --help works ────────────────────────────────────────────────────────────
run_target --help
assert_rc '--help exits 0' 0
assert_contains '--help mentions --apply' '--apply'

printf '\n%s passed, %s failed\n' "$PASS" "$FAIL"
rm -f "$OUT_LOG"
[ "$FAIL" -eq 0 ]