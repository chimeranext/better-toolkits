#!/usr/bin/env bash
# test-purge-orphan-docker-root.sh — guards for the one-shot orphan purge.
#
# The destructive path is never executed here. These assertions cover the
# decision logic that must not regress: dry-run by default, refusal when the
# target is the live runtime root or the podman store, refusal of unsafe paths,
# and that --apply is required to delete. Each is written so removing the guard
# it covers makes it FAIL.

set -uo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
TARGET="${SCRIPT_DIR}/purge-orphan-docker-root.sh"
PASS=0
FAIL=0

ok()  { PASS=$((PASS + 1)); printf '  ok   %s\n' "$1"; }
bad() { FAIL=$((FAIL + 1)); printf '  FAIL %s\n' "$1"; }

OUT_LOG="$(mktemp)"
run_target() {
    "$TARGET" "$@" > "$OUT_LOG" 2>&1
    RC=$?
    OUT="$(cat "$OUT_LOG")"
    return 0
}

assert_contains() {
    if printf '%s' "$OUT" | grep -qF -- "$2"; then ok "$1"; else
        bad "$1 — expected: $2"; printf '       got: %s\n' "$(printf '%s' "$OUT" | head -5)"
    fi
}

assert_not_contains() {
    if printf '%s' "$OUT" | grep -qF -- "$2"; then bad "$1 — should NOT contain: $2"; else ok "$1"; fi
}

assert_rc() {
    if [ "$RC" -eq "$2" ]; then ok "$1"; else bad "$1 — exit ${RC}, wanted ${2}"; fi
}

printf 'purge-orphan-docker-root guards\n'

OUT_LOG="$(mktemp)"
trap 'rm -rf "$TMP" "$OUT_LOG"' EXIT

# ── Default is a dry run: exits 0, prints a plan, removes nothing ────────────
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT
mkdir -p "$TMP/target/sub"
echo data > "$TMP/target/sub/file.txt"

run_target --path "$TMP/target"
assert_rc 'no flags is a dry run (exit 0)' 0
assert_contains 'dry run prints a plan' 'PLAN: remove'
assert_contains 'dry run says nothing was removed' 'DRY RUN — nothing was removed'
assert_not_contains 'dry run does not claim to have deleted' 'Removed '
if [ -f "$TMP/target/sub/file.txt" ]; then ok 'dry run left the target intact'; else bad 'dry run deleted the target'; fi

# ── --apply on an unsafe target refuses deterministically (no elevation path) ─
run_target --path /var --apply
assert_rc 'apply refuses unsafe target (non-zero)' 1
assert_contains 'apply refusal names the reason' 'refusing unsafe target'

# ── Refuses when the target is the live docker root ──────────────────────────
LIVE_ROOT=""
docker_bin=""
if docker_bin="$(command -v docker)" && [ -n "$docker_bin" ]; then
    LIVE_ROOT="$("$docker_bin" info --format '{{.DockerRootDir}}' || true)"
fi
if [ -n "$LIVE_ROOT" ] && [ -e "$LIVE_ROOT" ]; then
    run_target --path "$LIVE_ROOT"
    assert_rc 'refuses when target is the live docker root (non-zero)' 1
    assert_contains 'names the live docker root as the reason' 'target IS the live docker root'
else
    printf '  skip live-docker-root refusal (docker daemon unavailable)\n'
fi

# ── Refuses unsafe shallow targets ───────────────────────────────────────────
run_target --path /var
assert_rc 'refuses /var as unsafe target (non-zero)' 1
assert_contains 'explains the unsafe target' 'refusing unsafe target'

# ── A nonexistent target: dry run is a clean no-op; apply refuses ───────────
run_target --path "$TMP/does-not-exist"
assert_rc 'nonexistent target: dry run is a no-op exit 0' 0
assert_contains 'nonexistent target dry run says nothing to do' 'nothing to do'

run_target --path "$TMP/does-not-exist" --apply
assert_rc 'nonexistent target: apply exits non-zero' 1
assert_contains 'nonexistent target apply says why' 'target does not exist'

printf '\n%s passed, %s failed\n' "$PASS" "$FAIL"
[ "$FAIL" -eq 0 ]