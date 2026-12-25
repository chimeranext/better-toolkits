#!/usr/bin/env bash
# Detects accidental PR supersets / undeclared stacks (fail-closed).
# SSOT used by ready-to-review-mergeable gate and (best-effort) PRDS hook.
#
# Exit 0: no violation / declared stack / not applicable.
# Exit 1: violation (superset or undeclared dependency) with actionable fix.
# Exit 2: usage/tooling error (caller may treat as fail-open for best-effort hooks).
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

usage() {
  cat <<'USAGE'
usage: check-pr-stack-scope.sh [--repo OWNER/REPO] [--head BRANCH] [--base BASE] [--pr NUMBER]
Checks open PRs for accidental superset/undeclared-stack relations.
USAGE
}

REPO=""
HEAD_BRANCH=""
BASE_BRANCH=""
PR_NUMBER=""

while [ $# -gt 0 ]; do
  case "$1" in
    --repo) REPO="$2"; shift 2 ;;
    --head) HEAD_BRANCH="$2"; shift 2 ;;
    --base) BASE_BRANCH="$2"; shift 2 ;;
    --pr) PR_NUMBER="$2"; shift 2 ;;
    -h|--help) usage; exit 0 ;;
    *) echo "unknown arg: $1"; usage; exit 2 ;;
  esac
done

need() { command -v "$1" 1>"${TMPDIR:-/tmp}/stack-scope-need.log" || { echo "missing required command: $1"; exit 2; }; }
need git
need gh
need jq

if [ -z "$HEAD_BRANCH" ]; then
  HEAD_BRANCH="$(git rev-parse --abbrev-ref HEAD)"
fi
if [ -z "$REPO" ]; then
  REPO="$(gh repo view --json nameWithOwner -q .nameWithOwner || true)"
fi
if [ -z "$REPO" ]; then
  echo "cannot resolve repo (pass --repo OWNER/REPO)"
  exit 2
fi
if [ -z "$BASE_BRANCH" ]; then
  BASE_BRANCH="$(bash "$SCRIPT_DIR/detect-repo-default-branch.sh" --repo "$REPO")"
fi

TRUNK_BRANCH="$(gh repo view "$REPO" --json defaultBranchRef -q .defaultBranchRef.name || true)"
if [ -z "$TRUNK_BRANCH" ]; then
  TRUNK_BRANCH="main"
fi
if [ "$HEAD_BRANCH" = "$BASE_BRANCH" ] || [ "$HEAD_BRANCH" = "$TRUNK_BRANCH" ]; then
  echo "not applicable (checked-out branch is the base branch)"
  exit 0
fi

CURRENT_BASE="$BASE_BRANCH"
if [ -z "$PR_NUMBER" ]; then
  PR_NUMBER="$(gh pr list --repo "$REPO" --head "$HEAD_BRANCH" --state open --json number -q '.[0].number' || true)"
fi
if [ -n "$PR_NUMBER" ]; then
  CURRENT_BASE="$(gh pr view "$PR_NUMBER" --repo "$REPO" --json baseRefName -q .baseRefName || echo "$BASE_BRANCH")"
fi

git fetch origin --quiet || true

HEAD_SHA="$(git rev-parse --verify "${HEAD_BRANCH}^{commit}" || git rev-parse --verify "origin/${HEAD_BRANCH}^{commit}")"

TMP="$(mktemp)"
trap 'rm -f "$TMP"' EXIT
gh pr list --repo "$REPO" --state open --limit 200 --json number,headRefName,baseRefName,url 1>"$TMP"

base_of() {
  jq -r --arg h "$1" 'map(select(.headRefName == $h)) | .[0].baseRefName // empty' "$TMP"
}

# Walk the declared stack map (headRefName -> baseRefName) from a start branch.
# True when target appears in the chain (inclusive of start), stopping at trunk.
chain_contains() {
  local target="$2" cur="$1" seen="" depth=0
  while [ -n "$cur" ] && [ "$depth" -lt 100 ]; do
    if [ "$cur" = "$target" ]; then return 0; fi
    if [ "$cur" = "$TRUNK_BRANCH" ] || [ "$cur" = "$BASE_BRANCH" ]; then break; fi
    case ":${seen}:" in *":${cur}:"*) break ;; esac
    seen="${seen:+${seen}:}${cur}"
    cur="$(base_of "$cur")"
    depth=$((depth+1))
  done
  return 1
}

violations=0
while IFS= read -r row; do
  n="$(echo "$row" | jq -r '.number')"
  other_head="$(echo "$row" | jq -r '.headRefName')"
  other_base="$(echo "$row" | jq -r '.baseRefName')"
  url="$(echo "$row" | jq -r '.url')"
  [ "$other_head" = "$HEAD_BRANCH" ] && continue

  other_sha="$(git rev-parse --verify "origin/${other_head}^{commit}" || true)"
  [ -z "$other_sha" ] && continue

  if [ "$CURRENT_BASE" = "$other_head" ]; then
    echo "OK: declared stack (this PR base is ${other_head}; bottom PR #${n} ${url})"
    continue
  fi
  if [ "$other_base" = "$HEAD_BRANCH" ]; then
    echo "OK: declared stack (PR #${n} stacks on this branch: ${url})"
    continue
  fi
  if chain_contains "$CURRENT_BASE" "$other_head"; then
    echo "OK: declared stack (PR #${n} ${other_head} is a declared ancestor in the stack chain: ${url})"
    continue
  fi
  if chain_contains "$other_base" "$HEAD_BRANCH"; then
    echo "OK: declared stack (PR #${n} ${other_head} is a declared descendant in the stack chain: ${url})"
    continue
  fi

  mb_other_in_head="$(git merge-base "$HEAD_SHA" "$other_sha" || true)"
  mb_head_in_other="$(git merge-base "$other_sha" "$HEAD_SHA" || true)"

  if [ "$mb_other_in_head" = "$other_sha" ] && [ "$mb_head_in_other" != "$HEAD_SHA" ]; then
    echo "BLOCKED: PR head '${HEAD_BRANCH}' contains commits of PR #${n} (${other_head}, ${url})."
    echo "  Both target trunk or are undeclared. Fix (choose one):"
    echo "  - declare stack: gh pr edit ${PR_NUMBER:-<THIS_PR_NUMBER>} --base ${other_head}  (make #${n} the bottom)"
    echo "  - or merge/close #${n} first, then rebase ${HEAD_BRANCH} onto ${BASE_BRANCH} to drop duplicated commits"
    echo "  - or close #${n} as superseded (only with explicit human confirmation)"
    violations=$((violations+1))
  elif [ "$mb_head_in_other" = "$HEAD_SHA" ] && [ "$mb_other_in_head" != "$other_sha" ]; then
    # head is ancestor of other PR: only warn when this branch has commits ahead of base
    # (a fresh branch off main is ancestor of every open PR - not a violation).
    base_sha="$(git rev-parse --verify "origin/${BASE_BRANCH}^{commit}" || true)"
    if [ -n "$base_sha" ] && [ "$HEAD_SHA" != "$base_sha" ] && [ "$(git merge-base "$HEAD_SHA" "$base_sha" || true)" != "$HEAD_SHA" ]; then
      : # head is not ancestor of base in unexpected way; ignore
    fi
    if [ -n "$base_sha" ] && [ "$HEAD_SHA" = "$base_sha" ]; then
      continue
    fi
    echo "WARN: PR head '${HEAD_BRANCH}' is contained in PR #${n} (${other_head}, ${url})."
    echo "  Check: make this PR the bottom, or retarget #${n} to base ${HEAD_BRANCH} (declared stack), or close the duplicate."
  fi
done < <(jq -c '.[]' "$TMP")

if [ "$violations" -gt 0 ]; then
  echo "stack-scope check: FAIL (${violations} violation(s))"
  exit 1
fi

echo "stack-scope check: PASS (no accidental superset/undeclared stack)"
