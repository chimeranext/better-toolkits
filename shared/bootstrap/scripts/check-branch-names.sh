#!/usr/bin/env bash
# check-branch-names.sh — report legacy branch names in project docs.
#
# Usage: bash shared/bootstrap/scripts/check-branch-names.sh <repo-dir>
#
# Greps standalone `develop` / `staging` branch references in AGENTS.md,
# README.md, and docs/ (excluding archives, worktrees, and build dirs).
# Exit 1 when matches exist so initial-setup alignment is verifiable;
# exit 0 when clean. References in prose that merely describe a staging
# environment still print — the agent judges branch context before editing.
set -u

TARGET="${1:-.}"
[ -d "$TARGET" ] || { echo "error: repo dir not found: $TARGET" >&2; exit 2; }

PATHS=()
[ -f "$TARGET/AGENTS.md" ] && PATHS+=("$TARGET/AGENTS.md")
[ -f "$TARGET/README.md" ] && PATHS+=("$TARGET/README.md")
[ -d "$TARGET/docs" ] && PATHS+=("$TARGET/docs")
[ "${#PATHS[@]}" -gt 0 ] || { echo "check-branch-names: no docs paths found in $TARGET"; exit 0; }

MATCHES="$(grep -rnwE --include='*.md' --exclude-dir=archive --exclude-dir=node_modules \
  --exclude-dir=.git --exclude-dir=target --exclude-dir=worktrees \
  --exclude-dir=.agents 'develop|staging' "${PATHS[@]}" || true)"
if [ -n "$MATCHES" ]; then
  printf '%s\n' "$MATCHES"
  echo "check-branch-names: legacy branch names found (update branch contexts to dev/stage)" >&2
  exit 1
fi
echo "check-branch-names: clean ($TARGET)"
