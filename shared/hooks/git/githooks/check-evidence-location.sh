#!/usr/bin/env bash
# check-evidence-location.sh — refuse root-level evidence files (WTD doctrine 6).
#
# Usage:
#   check-evidence-location.sh            # staged files (pre-commit)
#   check-evidence-location.sh --tracked  # tracked files (pre-push)
#
# Evidence for a change lives under openspec/changes/<change>/evidence/;
# a root-level evidence-*.md becomes part of the repo root on integration.
set -u

MODE="${1:-staged}"
if [ "$MODE" = "--tracked" ]; then
  FOUND="$(git ls-files --cached | grep -E '^evidence-[^/]+\.md$' || true)"
else
  FOUND="$(git diff --cached --name-only --diff-filter=ACM | grep -E '^evidence-[^/]+\.md$' || true)"
fi

if [ -n "$FOUND" ]; then
  echo "error: root-level evidence files are not allowed (WTD doctrine 6):" >&2
  printf '%s\n' "$FOUND" >&2
  echo "Move evidence into the home of its change instead:" >&2
  echo "  openspec/changes/<change>/evidence/<file>" >&2
  exit 1
fi
exit 0
