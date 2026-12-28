#!/usr/bin/env bash
# purge-snap-revisions.sh — remove old/disabled snap revisions and the snapd cache.
#
# Defaults to --dry-run: prints exactly what would be removed and the space
# involved, changes nothing. --apply is required to mutate. Only disabled
# (old) revisions are removed; the active revision of each snap is untouched.
#
# Stream policy: no stderr discarded, no bare folds, no null device. Probes
# capture stdout into variables; errors reach the terminal.

set -euo pipefail

APPLY=0
while [ $# -gt 0 ]; do
    case "$1" in
        --apply) APPLY=1; shift ;;
        --dry-run) APPLY=0; shift ;;
        -h|--help)
            printf 'Usage: %s [--apply] [--dry-run]\n' "$0"
            printf '  (no flags)  dry run: list old revisions + cache size, change nothing\n'
            printf '  --dry-run   explicit dry run\n'
            printf '  --apply     remove disabled revisions + clear snapd cache\n'
            exit 0 ;;
        *) printf 'ERROR: unknown option: %s\n' "$1" >&2; exit 1 ;;
    esac
done

fmt_size() {
    local out
    if out="$(numfmt --to=iec --suffix=B "$(( $1 * 1024 ))")"; then
        printf '%s' "$out"
    else
        printf '%sKB' "$1"
    fi
}

# Collect disabled revisions. `snap list --all` marks old revisions with
# "disabled" (English) or "desactivado" (Spanish, the default locale here).
REV_LIST=""
SNAP_BIN=""
if SNAP_BIN="$(command -v snap)" && [ -n "$SNAP_BIN" ]; then
    REV_LIST="$("$SNAP_BIN" list --all | awk 'NR>1 && /desactivado|disabled/ {print $1, $3}')"
fi

CACHE_KB=0
CACHE_STATE="absent"
if [ -d /var/lib/snapd/cache ]; then
    CACHE_STATE="present"
    CACHE_KB_RAW=""
    # Prefer pkexec when unprivileged: the cache is root-owned, so a direct du
    # both fails and prints a permission error we do not want in the plan.
    if [ "$(id -u)" -ne 0 ]; then
        PK=""
        if PK="$(command -v pkexec)" && [ -n "$PK" ]; then
            CACHE_KB_RAW="$("$PK" du -sk /var/lib/snapd/cache | awk '{print $1}' || true)"
        fi
    else
        CACHE_KB_RAW="$(du -sk /var/lib/snapd/cache | awk '{print $1}' || true)"
    fi
    CACHE_KB="${CACHE_KB_RAW:-0}"
fi

echo "=== purge-snap-revisions ==="
echo "Disabled/old revisions found: $(printf '%s\n' "$REV_LIST" | grep -c . || true)"
if [ -n "$REV_LIST" ]; then
    printf '%s\n' "$REV_LIST" | head -50
    total="$(printf '%s\n' "$REV_LIST" | grep -c . || true)"
    if [ "$total" -gt 50 ]; then echo "... and $((total - 50)) more"; fi
fi
echo "snapd cache size: $(fmt_size "$CACHE_KB")"
echo

if [ "$APPLY" -ne 1 ]; then
    echo "DRY RUN — nothing was removed. Re-run with --apply to remove old revisions and clear the cache."
    exit 0
fi

# Require root; prefer pkexec.
if [ "$(id -u)" -ne 0 ]; then
    PK=""
    if PK="$(command -v pkexec)" && [ -n "$PK" ]; then
        exec "$PK" "$0" --apply
    fi
    SUDO=""
    if SUDO="$(command -v sudo)" && [ -n "$SUDO" ]; then
        exec "$SUDO" "$0" --apply
    fi
    printf 'ERROR: need root to prune snap revisions; neither pkexec nor sudo available.\n' >&2
    exit 1
fi

# Keep the last 2 revisions per snap (refresh.retain) then remove older disabled ones.
snap set system refresh.retain=2 || true

if [ -n "$REV_LIST" ]; then
    printf '%s\n' "$REV_LIST" | while read -r name rev; do
        [ -n "${name:-}" ] || continue
        printf 'removing %s revision %s\n' "$name" "$rev"
        snap remove --revision="$rev" "$name" || printf 'WARN: failed to remove %s %s\n' "$name" "$rev" >&2
    done
fi

# Clear the snap download cache (safe: re-downloadable on demand).
# NOTE: `snap prune` is not available in all snapd versions; delete the cache
# contents directly instead.
if [ -d /var/lib/snapd/cache ]; then
    printf 'clearing /var/lib/snapd/cache\n'
    find /var/lib/snapd/cache -mindepth 1 -delete || true
fi

echo "Done. Remaining cache size: $(du -sk /var/lib/snapd/cache | awk '{print $1}')KB"