#!/usr/bin/env bash
# purge-orphan-docker-root.sh — remove a stale Docker root that no live runtime uses.
#
# ONE-SHOT orphan purge, not a recurring stage. Defaults to --dry-run and prints
# the full plan before it deletes. Safety invariants, each checked before any
# deletion: (1) target is not the live docker root, (2) not the rootless podman
# store, (3) no process holds the target open, (4) --apply required to delete.
# The plan is computed once and printed by both paths so the preview cannot drift.
#
# Stream policy: no stderr is redirected to null or folded into stdout without a
# log sink. Probes capture stdout into a variable and let errors reach the
# terminal naturally.

set -euo pipefail

TARGET="/var/lib/docker"
APPLY=0

die() { printf 'ERROR: %s\n' "$*" >&2; exit 1; }
note() { printf 'note: %s\n' "$*" >&2; }

usage() {
    printf 'Usage: %s [--path PATH] [--apply] [--dry-run]\n' "$0"
    printf '  (no flags)  dry run: print the plan, change nothing [default]\n'
    printf '  --dry-run   explicit dry run\n'
    printf '  --apply     delete the target after all safety checks pass\n'
    printf '  --path PATH target to purge (default: /var/lib/docker)\n'
    printf 'Refuses when the target is the live runtime root, the rootless podman\n'
    printf 'store, or held open by a process. --apply is required to delete.\n'
}

ORIG_ARGS=("$@")

# Capture the invoking (non-root) user's rootless podman store BEFORE any
# elevation: under pkexec/sudo, $HOME and podman's graph root switch to the
# root/system context, which would hide the user's real rootless store and let
# the conflict check pass incorrectly. Re-exec carries this via the environment.
INVOKER_PODMAN_STORE=""
INVOKER_PODMAN_BIN=""
if INVOKER_PODMAN_BIN="$(command -v podman)" && [ -n "$INVOKER_PODMAN_BIN" ]; then
    INVOKER_PODMAN_STORE="$("$INVOKER_PODMAN_BIN" info --format '{{.Store.GraphRoot}}' || true)"
fi

while [ $# -gt 0 ]; do
    case "$1" in
        --apply) APPLY=1; shift ;;
        --dry-run) APPLY=0; shift ;;
        --path) TARGET="${2:?--path needs a value}"; shift 2 ;;
        -h|--help) usage; exit 0 ;;
        *) die "unknown option: $1" ;;
    esac
done

# Resolve tools by capturing stdout into a variable (never discarding a stream).
have_docker=0
docker_bin=""
if docker_bin="$(command -v docker)" && [ -n "$docker_bin" ]; then
    have_docker=1
fi
have_podman=0
podman_bin=""
if podman_bin="$(command -v podman)" && [ -n "$podman_bin" ]; then
    have_podman=1
fi

plan_reachable=1
plan_reasons=()
live_docker_root=""
podman_store=""

if [ ! -e "$TARGET" ]; then
    # A dry run on an absent target is a successful no-op (nothing to preview
    # or delete); only --apply should treat absence as worth reporting.
    if [ "$APPLY" -eq 1 ]; then
        plan_reachable=0
        plan_reasons+=("target does not exist: $TARGET")
    else
        echo "=== purge-orphan-docker-root ==="
        echo "Target:        $TARGET"
        echo "Size (apparent): absent"
        echo "RESULT: nothing to do — target does not exist (dry run, no changes)."
        exit 0
    fi
fi

# Target must not be the live docker root.
if [ "$have_docker" -eq 1 ]; then
    if live_docker_root="$("$docker_bin" info --format '{{.DockerRootDir}}')" && [ -n "$live_docker_root" ]; then
        :
    else
        live_docker_root=""
        note "docker daemon did not answer; treating as no live docker root."
    fi
fi
if [ -n "$live_docker_root" ]; then
    target_real="$(readlink -f "$TARGET" || printf '%s' "$TARGET")"
    live_real="$(readlink -f "$live_docker_root" || printf '%s' "$live_docker_root")"
    if [ "$target_real" = "$live_real" ]; then
        plan_reachable=0
        plan_reasons+=("target IS the live docker root: $live_docker_root")
    fi
fi

# Target must not be the rootless podman store. Check BOTH the runtime's store
# (which under root is the system store) AND the invoking user's rootless store
# (captured before elevation and passed through the re-exec), so the check cannot
# be fooled by the context switch.
check_store_conflict() {
    local store="$1"
    [ -n "$store" ] || return 0
    local target_real store_real
    target_real="$(readlink -f "$TARGET" || printf '%s' "$TARGET")"
    store_real="$(readlink -f "$store" || printf '%s' "$store")"
    if [ "$target_real" = "$store_real" ]; then
        plan_reachable=0
        plan_reasons+=("target IS a podman store: $store")
    fi
}
if [ -n "${INVOKER_PODMAN_STORE:-}" ]; then
    check_store_conflict "$INVOKER_PODMAN_STORE"
fi
if [ "$have_podman" -eq 1 ]; then
    if podman_store="$("$podman_bin" info --format '{{.Store.GraphRoot}}')" && [ -n "$podman_store" ]; then
        check_store_conflict "$podman_store"
    else
        podman_store=""
        note "podman did not answer; skipping the runtime podman-store conflict check."
    fi
fi

# Refuse unsafe targets (mount point or too shallow).
case "$TARGET" in
    /|/var|/var/lib) plan_reachable=0; plan_reasons+=("refusing unsafe target: $TARGET") ;;
esac

echo "=== purge-orphan-docker-root ==="
echo "Target:        $TARGET"
if [ -e "$TARGET" ]; then
    size=""
    if [ "$(id -u)" -eq 0 ]; then
        size="$(du -sh "$TARGET" | awk '{print $1}')"
    else
        # The target is root-owned; measure through pkexec so the dry-run plan
        # shows the real size instead of a permission-denied placeholder.
        if pkexec_bin="$(command -v pkexec)" && [ -n "$pkexec_bin" ]; then
            size="$("$pkexec_bin" du -sh "$TARGET" | awk '{print $1}')" || true
        fi
    fi
    echo "Size (apparent): ${size:-requires root to measure (pkexec unavailable/denied)}"
else
    echo "Size (apparent): absent"
fi
echo "Live docker root: ${live_docker_root:-<none>}"
echo "Podman store:     ${podman_store:-${INVOKER_PODMAN_STORE:-<none>}}"
echo

if [ "$plan_reachable" -ne 1 ]; then
    echo "RESULT: REFUSING to purge."
    for r in "${plan_reasons[@]}"; do echo "  - $r"; done
    exit 1
fi

# ── Elevation for --apply (after guards) ─────────────────────────────────────
# Guards above run unprivileged first, so unsafe or absent targets are refused
# with their reason and no privilege prompt. A reachable --apply re-execs
# elevated so the open-file check and the deletion run with sufficient
# privilege. Dry runs stay unprivileged. ORIG_ARGS is preserved (the parse
# loop above consumed $@ via shift); INVOKER_PODMAN_STORE passes through so
# the root context still checks the invoking user's rootless store.
if [ "$APPLY" -eq 1 ] && [ "$(id -u)" -ne 0 ]; then
    PK=""
    if PK="$(command -v pkexec)" && [ -n "$PK" ]; then
        exec pkexec env INVOKER_PODMAN_STORE="$INVOKER_PODMAN_STORE" "$0" "${ORIG_ARGS[@]}"
    fi
    SUDO=""
    if SUDO="$(command -v sudo)" && [ -n "$SUDO" ]; then
        exec sudo env INVOKER_PODMAN_STORE="$INVOKER_PODMAN_STORE" "$0" "${ORIG_ARGS[@]}"
    fi
    printf 'ERROR: --apply needs root and neither pkexec nor sudo is available.\n' >&2
    exit 1
fi

# Open-file check (only meaningful when the target exists). Use lsof +D, which
# lists files actually open inside the directory. fuser -m is deliberately NOT
# used: on a path that is not a mount point it reports unrelated processes
# (false positives), as observed on this host.
if [ -e "$TARGET" ]; then
    have_lsof=0
    lsof_bin=""
    if lsof_bin="$(command -v lsof)" && [ -n "$lsof_bin" ]; then
        have_lsof=1
    fi
    holders=""
    lsof_state="unknown"
    lsof_out_file="$(mktemp)"
    lsof_err_file="$(mktemp)"
    if [ "$have_lsof" -eq 1 ]; then
        # Capture stdout (open files on the target) and stderr (warnings) into
        # separate log files (allowed sinks), then validate against the TARGET.
        # Unrelated fuse/sysfs warnings on stderr must NOT make an otherwise
        # clean target look unverified.
        "$lsof_bin" +D "$TARGET" > "$lsof_out_file" 2> "$lsof_err_file" || true
        if grep -qiE "permission denied.${TARGET}|can.t opendir.${TARGET}|${TARGET}.*permission denied" "$lsof_err_file"; then
            lsof_state="unverified"
        elif [ -s "$lsof_out_file" ]; then
            holders="$(awk 'NR>1 {print $1}' "$lsof_out_file" | sort -u | tr '\n' ' ' || true)"
            lsof_state="ok"
        else
            # No output and no target-specific error: nothing holds the target open.
            lsof_state="ok"
        fi
        rm -f "$lsof_out_file" "$lsof_err_file"
    fi
    case "$lsof_state" in
        ok) echo "Open handles:  none detected (lsof +D)" ;;
        unverified) echo "Open handles:  UNVERIFIED (lsof could not read the target fully; needs root)" ;;
        *) echo "Open handles:  UNKNOWN (lsof not installed)" ;;
    esac
    if [ "$APPLY" -eq 1 ]; then
        # Strict: apply only proceeds when we positively verified the tree is free.
        if [ "$lsof_state" != "ok" ] || [ -n "$holders" ]; then
            echo "RESULT: REFUSING to apply — cannot prove the target is free of open files. Re-run as root."
            exit 1
        fi
    else
        # Dry run: report honestly; a preview that cannot verify says so, but does not claim clean.
        if [ "$lsof_state" != "ok" ] || [ -n "$holders" ]; then
            echo "NOTE: dry run cannot prove the target is free of open files; verify before --apply."
        fi
    fi
fi

echo "PLAN: remove $TARGET and its contents."
echo "      This does not touch the rootless podman store or any live runtime root."

if [ "$APPLY" -ne 1 ]; then
    printf '\nDRY RUN — nothing was removed. Re-run with --apply to delete.\n'
    exit 0
fi

# Apply: elevation via pkexec when available, else sudo, else loud failure.
have_pkexec=0
pkexec_bin=""
if pkexec_bin="$(command -v pkexec)" && [ -n "$pkexec_bin" ]; then
    have_pkexec=1
fi
have_sudo=0
sudo_bin=""
if sudo_bin="$(command -v sudo)" && [ -n "$sudo_bin" ]; then
    have_sudo=1
fi
if [ "$(id -u)" -ne 0 ]; then
    if [ "$have_pkexec" -eq 1 ]; then
        exec "$pkexec_bin" "$0" --path "$TARGET" --apply
    elif [ "$have_sudo" -eq 1 ]; then
        exec "$sudo_bin" "$0" --path "$TARGET" --apply
    else
        die "need root to delete $TARGET and neither pkexec nor sudo is available"
    fi
fi

before="$(df -Pk / | awk 'NR==2 {print $4}')"
rm -rf "$TARGET"
after="$(df -Pk / | awk 'NR==2 {print $4}')"
delta=$(( after - before ))
printf 'Removed %s. Free delta: %s (measured, not predicted)\n' "$TARGET" "$(numfmt --to=iec --suffix=B "$((delta * 1024))" || echo "${delta}KB")"