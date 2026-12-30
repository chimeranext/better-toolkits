#!/usr/bin/env bash
# opsx-sync-apply.sh — apply legacy delta specs into living specs (shared engine).
#
# Used by BOTH /opsx-sync and /sweep-unstaged (mandatory when drift detected).
# Living specs under openspec/specs/ are the standard: new work edits them
# directly and creates NO delta specs. This engine exists only for legacy
# changes that still carry delta specs under openspec/changes/<slug>/specs/.
# It applies those deltas into openspec/specs/ NATIVELY (same logic as the
# .ps1 twin) and NEVER archives: no archive subcommand call, no change folder
# is moved, ever.
#
# Rules (per OpenSpec OPSX delta-spec merge):
#   - main spec missing        → write normalized delta (ADD)
#   - main spec exists, drift  → replace with normalized delta (UPDATE)
#   - `## REMOVED` section     → strip that block and everything after it
# Normalization: a leading `# Spec Delta` title becomes
# `# <domain> Specification`; `## ADDED Requirements` and
# `## MODIFIED Requirements` become `## Requirements`.
#
# Anti-delta recurrence-guard:
#   A main spec must never itself be a raw delta. `guard_anti_delta` runs as a
#   pre-condition and fails (exit 1) with a stderr diagnostic if a main spec
#   already carries the `# Spec Delta` header, so drift cannot silently persist.
#
# BDD (dado/cuando/entonces):
#   - Given a legacy change whose delta has ADDED/REMOVED sections / When the
#     engine runs / Then the living spec is updated normalized and the change
#     folder stays in place (never archived).
#   - Given a change with NO delta specs (living-spec standard) / When the
#     engine runs / Then nothing is written and nothing moves.
#   - Given a main spec that already is `# Spec Delta` / When the engine
#     validates / Then it reports exit 1, never a silent pass.
#
# Exit: 0 ok; 1 failure or ambiguous (multiple changes → HITL required).
# Never discards stderr; no redirections to null.

set -u

ROOT_DIR=""
CHANGE=""
while [ "$#" -gt 0 ]; do
  case "$1" in
    --change=*) CHANGE="${1#--change=}" ;;
    --change) shift; if [ "$#" -ge 1 ]; then CHANGE="$1"; fi ;;
    --root=*) ROOT_DIR="${1#--root=}" ;;
    --root) shift; if [ "$#" -ge 1 ]; then ROOT_DIR="$1"; fi ;;
    *) if [ -z "$CHANGE" ]; then CHANGE="$1"; else echo "opsx-sync-apply: unexpected argument: $1" >&2; exit 1; fi ;;
  esac
  shift
done

if [ -n "$ROOT_DIR" ]; then
  REPO_ROOT="$ROOT_DIR"
else
  REPO_ROOT="$(git rev-parse --show-toplevel)"
fi
CHANGES_DIR="$REPO_ROOT/openspec/changes"
SPECS_DIR="$REPO_ROOT/openspec/specs"

if [ ! -d "$CHANGES_DIR" ] || [ ! -d "$SPECS_DIR" ]; then
  echo "opsx-sync-apply: repo has no openspec/changes or openspec/specs (skip)" >&2
  exit 0
fi

# Resolve the change dir.
# With --change <slug> → only that change. Without → iterate ALL active changes
# (every change under openspec/changes/ that has a specs/ dir). The sweep runs
# this before /goodnight or /exit, so absolutely nothing may be left unsynced.
if [ -n "$CHANGE" ]; then
  CHANGE_DIR="$CHANGES_DIR/$CHANGE"
  if [ ! -d "$CHANGE_DIR" ]; then
    echo "opsx-sync-apply: unknown change: $CHANGE" >&2
    exit 1
  fi
  CHANGE_DIRS="$CHANGE_DIR"
else
  CHANGE_DIRS="$(find "$CHANGES_DIR" -type d -path "*/specs" | sed 's#/specs$##' | sort -u)"
fi

FAIL=0
APPLIED=0

# ---------------------------------------------------------------------------
# guard_anti_delta <file> — anti-delta recurrence-guard.
# Returns 1 if the file still carries the raw `# Spec Delta` header. Applied to
# main spec DESTINATIONS: a main spec must never be a raw delta.
# ---------------------------------------------------------------------------
guard_anti_delta() {
  local f="$1"
  [ -f "$f" ] || return 0
  if head -n 40 "$f" | grep -qE '^# Spec Delta[[:space:]]*$'; then
    echo "opsx-sync-apply: anti-delta guard: '$f' is a raw '# Spec Delta' spec" >&2
    return 1
  fi
  return 0
}

# Normalize one delta file into its living-spec form.
# $1 = delta file, $2 = domain_leaf (for the Spec Delta title), $3 = out file
normalize_delta() {
  local delta="$1" domain_leaf="$2" out="$3"
  # Strip from `## REMOVED` onward (both ADD and UPDATE), then normalize
  # the title and the operation section headers.
  awk -v leaf="$domain_leaf" '
    /^## REMOVED([[:space:]]|$)/ { exit }
    NR == 1 && /^# Spec Delta[[:space:]]*$/ { print "# " leaf " Specification"; next }
    /^## ADDED Requirements[[:space:]]*$/ { print "## Requirements"; next }
    /^## MODIFIED Requirements[[:space:]]*$/ { print "## Requirements"; next }
    { print }
  ' "$delta" > "$out"
}

# Apply ONE change. Writes living specs natively; never moves the change.
apply_change() {
  local change_dir="$1"

  # Pre-condition (recurrence-guard): none of this change's main-spec
  # destinations may already be a raw `# Spec Delta` spec.
  local delta rel domain_rel main_spec domain_leaf tmp
  while IFS= read -r delta; do
    [ -f "$delta" ] || continue
    rel="${delta#"$change_dir/"}"          # specs/<domain>/spec.md
    domain_rel="${rel#specs/}"             # <domain>/spec.md
    main_spec="$SPECS_DIR/$domain_rel"
    if ! guard_anti_delta "$main_spec"; then
      FAIL=1
      return
    fi
    domain_leaf="$(basename "$(dirname "$domain_rel")")"
    tmp="$(mktemp)"
    normalize_delta "$delta" "$domain_leaf" "$tmp"
    if [ ! -f "$main_spec" ]; then
      mkdir -p "$(dirname "$main_spec")"
      cat "$tmp" > "$main_spec"
      APPLIED=$((APPLIED + 1))
      echo "ADD    $domain_rel"
    elif ! cmp -s "$tmp" "$main_spec"; then
      cat "$tmp" > "$main_spec"
      APPLIED=$((APPLIED + 1))
      echo "UPDATE $domain_rel"
    fi
    rm -f "$tmp"
  done < <(find "$change_dir" -type f -path "*/specs/*/spec.md" | sort)
}

while IFS= read -r change_dir; do
  [ -d "$change_dir" ] || continue
  apply_change "$change_dir"
  if [ "$FAIL" -ne 0 ]; then
    break
  fi
done <<< "$CHANGE_DIRS"

if [ "$FAIL" -ne 0 ]; then
  echo "opsx-sync-apply: FAILURES — partial apply." >&2
  exit 1
fi
echo "opsx-sync-apply: applied=$APPLIED"
exit 0
