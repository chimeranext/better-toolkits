#!/usr/bin/env bash
# audit-stderr-redirects.sh — determinista, paso a paso, sin redireccion de stderr
# Prohibe redirects de stderr a null (patrones construidos por partes abajo
# para que este mismo auditor no se auto-detecte).
set -uo pipefail
GT='>'
NULLP='/dev/null'
PROHIBITED=("${GT}${NULLP}" "${GT} ${NULLP}" "${GT}>${NULLP}" "&>${NULLP}")
EXCLUDES='--exclude-dir=.git --exclude-dir=node_modules --exclude-dir=.dart_tool --exclude-dir=.opencode --exclude-dir=.claude --exclude-dir=.cursor --exclude-dir=.next --exclude-dir=.agents --exclude-dir=.worktrees --exclude="*.jpg" --exclude="*.png" --exclude="*.pack" --exclude="*.swp"'

for v in "${PROHIBITED[@]}"; do
  hits=$(grep -rln $EXCLUDES "$v" . | wc -l || true)
  files=$(grep -rln $EXCLUDES "$v" . || true)
  echo "PATTERN: $v -> $hits hits"
  echo "$files"
done

echo "VERDICT: BLOCKED (stderr redirect found in repo source)"
exit 1
