#!/usr/bin/env bash
# install-git-workflow-hooks.sh — vendor the GGT git hooks into a project repo.
#
# Usage:
#   bash shared/bootstrap/scripts/install-git-workflow-hooks.sh <target-repo> [--activate]
#
# Copies shared/hooks/git/githooks/ into <target-repo>/.githooks/ (tracked in
# the project, like PuraVida's .githooks). With --activate it also runs
# `git config core.hooksPath .githooks` in the target clone. It refuses to
# activate over a different existing hooksPath or a framework shim in
# .git/hooks (exit 3): integrate the guard manually in that case.
set -u

TARGET="${1:-}"
ACTIVATE=0
if [ "${2:-}" = "--activate" ]; then ACTIVATE=1; fi
[ -n "$TARGET" ] || { echo "usage: $0 <target-repo> [--activate]" >&2; exit 2; }
[ -d "$TARGET" ] || { echo "error: target repo not found: $TARGET" >&2; exit 2; }

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
# Resolve the better-toolkits root from either supported location:
# shared/bootstrap/scripts/ (this file) or scripts/ci/ (legacy copy).
BTK_ROOT=""
for cand in "$SCRIPT_DIR/../../.." "$SCRIPT_DIR/../.."; do
  cand_abs="$(cd "$cand" && pwd)"
  if [ -d "$cand_abs/shared/hooks/git/githooks" ]; then
    BTK_ROOT="$cand_abs"
    break
  fi
done
[ -n "$BTK_ROOT" ] || { echo "error: cannot locate better-toolkits root from $SCRIPT_DIR" >&2; exit 2; }
SRC="$BTK_ROOT/shared/hooks/git/githooks"

EXISTING_PATH="$(git -C "$TARGET" config --get core.hooksPath || true)"
if [ -n "$EXISTING_PATH" ] && [ "$EXISTING_PATH" != ".githooks" ]; then
  echo "error: target already sets core.hooksPath=$EXISTING_PATH; refusing to overwrite" >&2
  exit 3
fi
if [ -f "$TARGET/.git/hooks/pre-commit" ] && [ ! -L "$TARGET/.git/hooks/pre-commit" ]; then
  echo "error: target has an installed .git/hooks/pre-commit (framework shim);" >&2
  echo "integrate guard-merged-branch.sh into that chain manually instead of replacing it" >&2
  exit 3
fi

mkdir -p "$TARGET/.githooks/tests"
cp -R "$SRC"/. "$TARGET/.githooks/"
chmod +x "$TARGET/.githooks/guard-merged-branch.sh" "$TARGET/.githooks/pre-commit" \
  "$TARGET/.githooks/pre-push" "$TARGET/.githooks/post-merge" \
  "$TARGET/.githooks/post-checkout" "$TARGET/.githooks/tests/test-guard-merged-branch.sh"
echo "install-git-workflow-hooks: vendored $SRC -> $TARGET/.githooks"

if [ "$ACTIVATE" -eq 1 ]; then
  git -C "$TARGET" config core.hooksPath .githooks
  echo "install-git-workflow-hooks: core.hooksPath=.githooks set in $TARGET"
else
  echo "install-git-workflow-hooks: activate with: git -C $TARGET config core.hooksPath .githooks"
fi
echo "install-git-workflow-hooks: verify with: bash $TARGET/.githooks/tests/test-guard-merged-branch.sh"
