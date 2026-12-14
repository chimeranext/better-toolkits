#!/usr/bin/env bash
# install-sweep.sh — vendor the sweep engine into a project repo.
#
# Usage:
#   bash shared/bootstrap/scripts/install-sweep.sh <target-repo>
#
# Copies the sweep engine and its OpenSpec sync applicator into the target
# repo's scripts/ci/ (vendor update: existing copies are refreshed from the
# SSOT so published fixes cascade). The /sweep-unstaged skill protocol stays
# in better-toolkits; this installs only the executable engine pair.
set -u

TARGET="${1:-}"
[ -n "$TARGET" ] || { echo "usage: $0 <target-repo>" >&2; exit 2; }
[ -d "$TARGET" ] || { echo "error: target repo not found: $TARGET" >&2; exit 2; }

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
BTK_ROOT=""
for cand in "$SCRIPT_DIR/../../.." "$SCRIPT_DIR/../.."; do
  cand_abs="$(cd "$cand" && pwd)"
  if [ -f "$cand_abs/toolkits/make-no-mistakes-toolkit/scripts/sweep-unstaged.sh" ]; then
    BTK_ROOT="$cand_abs"
    break
  fi
done
[ -n "$BTK_ROOT" ] || { echo "error: cannot locate better-toolkits root from $SCRIPT_DIR" >&2; exit 2; }

mkdir -p "$TARGET/scripts/ci"
for f in sweep-unstaged.sh sweep-unstaged.ps1 opsx-sync-apply.sh opsx-sync-apply.ps1; do
  if [ -f "$BTK_ROOT/toolkits/make-no-mistakes-toolkit/scripts/$f" ]; then
    cp "$BTK_ROOT/toolkits/make-no-mistakes-toolkit/scripts/$f" "$TARGET/scripts/ci/$f"
    echo "install-sweep: vendored scripts/ci/$f"
  fi
done
chmod +x "$TARGET/toolkits/make-no-mistakes-toolkit/scripts/sweep-unstaged.sh" "$TARGET/toolkits/make-no-mistakes-toolkit/scripts/opsx-sync-apply.sh"
echo "install-sweep: run with: bash $TARGET/toolkits/make-no-mistakes-toolkit/scripts/sweep-unstaged.sh [--json]"
