#!/usr/bin/env bash
# Makes main and dev undeletable on a repository, including for admins.
#
# Two layers:
#   1. Ruleset "Never delete main or dev" (bypass_actors: [], deletion +
#      non_fast_forward). Applies to the UI, the API, scripts, and
#      delete_branch_on_merge.
#   2. Classic branch protection with enforce_admins, no deletions, no force
#      pushes. Existing required checks, reviews and restrictions are
#      PRESERVED (read first, then update only the guard fields).
#
# Idempotent. Requires gh with admin on the repo.
#
# Usage:
#   bash shared/bootstrap/scripts/protect-long-lived-branches.sh [--dry-run]
#
# Env:
#   REPO                  default: the repo of the current directory
#   LONG_LIVED_BRANCHES   default: "main dev"
set -euo pipefail

DRY_RUN=0
for arg in "$@"; do
  case "$arg" in
    --dry-run) DRY_RUN=1 ;;
    -h|--help) sed -n '2,20p' "$0"; exit 0 ;;
    *) echo "error: unknown argument: $arg" >&2; exit 2 ;;
  esac
done

REPO="${REPO:-}"
if [ -z "$REPO" ]; then
  REPO="$(gh repo view --json nameWithOwner --jq .nameWithOwner)"
fi
LONG_LIVED_BRANCHES="${LONG_LIVED_BRANCHES:-main dev}"
RULESET_NAME="Never delete main or dev"

TMPD="$(mktemp -d)"
trap 'rm -rf "$TMPD"' EXIT

run() {
  if [ "$DRY_RUN" = 1 ]; then
    printf '[dry-run] %s\n' "$*" >&2
    return 0
  fi
  "$@"
}

need_admin() {
  local admin
  if ! admin="$(gh api "repos/${REPO}" --jq '.permissions.admin // false')"; then
    echo "error: cannot read ${REPO} (check gh auth)." >&2
    exit 1
  fi
  if [ "$admin" != "true" ]; then
    echo "error: need admin on ${REPO} (got admin=${admin})." >&2
    exit 1
  fi
}

ruleset_body() {
  cat <<JSON
{
  "name": "${RULESET_NAME}",
  "target": "branch",
  "enforcement": "active",
  "bypass_actors": [],
  "conditions": {
    "ref_name": {
      "include": [$(for b in $LONG_LIVED_BRANCHES; do printf '"refs/heads/%s", ' "$b"; done | sed 's/, $//')],
      "exclude": []
    }
  },
  "rules": [
    { "type": "deletion" },
    { "type": "non_fast_forward" }
  ]
}
JSON
}

ensure_ruleset() {
  local existing
  existing="$(gh api "repos/${REPO}/rulesets" --jq ".[] | select(.name==\"${RULESET_NAME}\") | .id" | head -1)" || existing=""
  ruleset_body > "$TMPD/ruleset.json"
  if [ -n "$existing" ]; then
    run gh api -X PUT "repos/${REPO}/rulesets/${existing}" --input "$TMPD/ruleset.json" > "$TMPD/ruleset.out"
    echo "ok: updated ruleset ${RULESET_NAME} id=${existing}"
  else
    run gh api -X POST "repos/${REPO}/rulesets" --input "$TMPD/ruleset.json" > "$TMPD/ruleset.out"
    echo "ok: created ruleset ${RULESET_NAME}"
  fi
}

ensure_classic_protection() {
  local branch="$1" current body
  if current="$(gh api "repos/${REPO}/branches/${branch}/protection")"; then
    body="$(printf '%s' "$current" | python3 -c '
import json, sys
cur = json.load(sys.stdin)
keep = {
    "required_status_checks": cur.get("required_status_checks"),
    "required_pull_request_reviews": cur.get("required_pull_request_reviews"),
    "restrictions": cur.get("restrictions"),
    "enforce_admins": True,
    "allow_force_pushes": False,
    "allow_deletions": False,
}
print(json.dumps(keep))
')"
  else
    body='{"required_status_checks": null, "enforce_admins": true, "required_pull_request_reviews": null, "restrictions": null, "allow_force_pushes": false, "allow_deletions": false}'
    echo "note: no classic protection on ${branch}; creating a minimal one"
  fi
  printf '%s' "$body" > "$TMPD/protection-${branch}.json"
  run gh api -X PUT "repos/${REPO}/branches/${branch}/protection" --input "$TMPD/protection-${branch}.json" > "$TMPD/protection-${branch}.out"
  echo "ok: classic protection on ${branch} (enforce_admins, no deletions, no force push; checks/reviews preserved)"
}

need_admin
ensure_ruleset
for branch in $LONG_LIVED_BRANCHES; do
  ensure_classic_protection "$branch"
done
echo "done: ${LONG_LIVED_BRANCHES} cannot be deleted on ${REPO}."
