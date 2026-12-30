#!/usr/bin/env bash
# install-bgi-gate.sh — vendor the BGI worktree symlink gate into a project repo.
#
# Usage:
#   bash shared/bootstrap/scripts/install-bgi-gate.sh <target-repo> [--force]
#
# Copies the gate script and its catalog SSOT into the target repo:
#   shared/bootstrap/scripts/worktree-symlink-build-artifacts.sh
#   shared/references/conventions/vendored-gitignore.toml
# The vendored gate resolves the catalog from the target repo root, so it is
# self-contained. It links only dependency dirs (node_modules, venvs);
# compiled outputs stay local (see build-artifacts-gitignore.md).
#
# Refuses to overwrite differing existing files without --force (exit 3).
set -u

TARGET="${1:-}"
FORCE=0
if [ "${2:-}" = "--force" ]; then FORCE=1; fi
[ -n "$TARGET" ] || { echo "usage: $0 <target-repo> [--force]" >&2; exit 2; }
[ -d "$TARGET" ] || { echo "error: target repo not found: $TARGET" >&2; exit 2; }

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
BTK_ROOT=""
for cand in "$SCRIPT_DIR/../../.." "$SCRIPT_DIR/../.."; do
  cand_abs="$(cd "$cand" && pwd)"
  if [ -f "$cand_abs/shared/bootstrap/scripts/worktree-symlink-build-artifacts.sh" ]; then
    BTK_ROOT="$cand_abs"
    break
  fi
done
[ -n "$BTK_ROOT" ] || { echo "error: cannot locate better-toolkits root from $SCRIPT_DIR" >&2; exit 2; }

GATE_SRC="$BTK_ROOT/shared/bootstrap/scripts/worktree-symlink-build-artifacts.sh"
CATALOG_SRC="$BTK_ROOT/shared/references/conventions/vendored-gitignore.toml"
GATE_DST="$TARGET/shared/bootstrap/scripts/worktree-symlink-build-artifacts.sh"
CATALOG_DST="$TARGET/shared/references/conventions/vendored-gitignore.toml"

for pair in "$GATE_SRC:$GATE_DST" "$CATALOG_SRC:$CATALOG_DST"; do
  src="${pair%%:*}"; dst="${pair#*:}"
  if [ -f "$dst" ] && ! cmp -s "$src" "$dst" && [ "$FORCE" -ne 1 ]; then
    echo "error: $dst exists and differs from the SSOT version; re-run with --force to vendor-update" >&2
    exit 3
  fi
done

mkdir -p "$TARGET/scripts/git-hooks" "$TARGET/shared/references/conventions"
cp "$GATE_SRC" "$GATE_DST"
cp "$CATALOG_SRC" "$CATALOG_DST"
chmod +x "$GATE_DST"
echo "install-bgi-gate: vendored gate -> $GATE_DST"
echo "install-bgi-gate: vendored catalog -> $CATALOG_DST"
echo "install-bgi-gate: run per worktree with: bash $GATE_DST <worktree-path>"
