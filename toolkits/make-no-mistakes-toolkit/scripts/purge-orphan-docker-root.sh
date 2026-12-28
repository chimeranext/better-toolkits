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
    plan_reachable=0
    plan_reasons+=("target does not exist: $TARGET")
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

# Target must not be the rootless podman store.
if [ "$have_podman" -eq 1 ]; then
    if podman_store="$("$podman_bin" info --format '{{.Store.GraphRoot}}')" && [ -n "$podman_store" ]; then
        :
    else
        podman_store=""
        note "podman did not answer; skipping the podman-store conflict check."
    fi
fi
if [ -n "$podman_store" ]; then
    target_real="$(readlink -f "$TARGET" || printf '%s' "$TARGET")"
    store_real="$(readlink -f "$podman_store" || printf '%s' "$podman_store")"
    if [ "$target_real" = "$store_real" ]; then
        plan_reachable=0
        plan_reasons+=("target IS the podman rootless store: $podman_store")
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
            size="$("$pkexec_bin" du -sh "$TARGET" | awk '{print $1}')"
        fi
    fi
    echo "Size (apparent): ${size:-requires root to measure (pkexec unavailable/denied)}"
else
    echo "Size (apparent): absent"
fi
echo "Live docker root: ${live_docker_root:-<none>}"
echo "Podman store:     ${podman_store:-<none>}"
echo

if [ "$plan_reachable" -ne 1 ]; then
    echo "RESULT: REFUSING to purge."
    for r in "${plan_reasons[@]}"; do echo "  - $r"; done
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
    lsof_err_file="$(mktemp)"
    if [ "$have_lsof" -eq 1 ]; then
        # Capture stdout+stderr together into a log file (allowed sink form),
        # then read both from it: holders from the body, warnings from the text.
        "$lsof_bin" +D "$TARGET" > "$lsof_err_file" 2>&1 || true
        if grep -qiE 'permission denied|can.t opendir' "$lsof_err_file"; then
            lsof_state="unverified"
        else
            holders="$(awk 'NR>1 {print $1}' "$lsof_err_file" | sort -u | tr '\n' ' ' || true)"
            lsof_state="ok"
        fi
        rm -f "$lsof_err_file"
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