#!/usr/bin/env bash
# provision-dev-branch.sh — provision the canonical GGT integration branch.
#
# Idempotent. Run inside a clone of the target repo:
#   bash shared/bootstrap/scripts/provision-dev-branch.sh --repo OWNER/REPO [--from main] [--dir TARGET_DIR]
#
# Steps:
#   1. Create and push `dev` from origin/<from> when missing.
#   2. Set the GitHub default branch to `dev`, enable automatic head-branch
#      deletion, and pin repo merge-method settings (GGT invariants 1-2).
#   3. Create the `dev` ruleset when missing (cloned from main-founders-only,
#      retargeted to refs/heads/dev, merge-method restriction dropped).
#   4. Run the sibling GGT audit with --require-dev when present.
set -u

REPO=""
FROM="main"
DIR="."
while [ $# -gt 0 ]; do
  case "$1" in
    --repo) REPO="${2:-}"; shift 2 ;;
    --from) FROM="${2:-}"; shift 2 ;;
    --dir) DIR="${2:-}"; shift 2 ;;
    -h|--help) echo "usage: $0 --repo OWNER/REPO [--from main] [--dir TARGET_DIR]"; exit 0 ;;
    *) echo "unknown arg: $1"; exit 2 ;;
  esac
done
[ -n "$REPO" ] || { echo "error: --repo OWNER/REPO is required" >&2; exit 2; }

TMPD="$(mktemp -d)"
trap 'rm -rf "$TMPD"' EXIT

# 1. dev branch
DEV_NAME="$(gh api "repos/$REPO/branches/dev" --jq .name || true)"
if [ -z "$DEV_NAME" ]; then
  echo "provision: dev missing — creating from origin/$FROM"
  git -C "$DIR" fetch origin "$FROM"
  git -C "$DIR" push origin "origin/$FROM:refs/heads/dev"
else
  echo "provision: dev exists ($DEV_NAME)"
fi

# 2. default branch
gh api -X PATCH "repos/$REPO" -f default_branch=dev -F delete_branch_on_merge=true -f allow_squash_merge=false -F allow_merge_commit=true -F allow_rebase_merge=true --jq .default_branch > "$TMPD/default.log" 2>&1
echo "provision: default branch = $(cat "$TMPD/default.log")"

# 2b. Local clone: origin/HEAD follows the default branch, not the clone date.
# A stale ref makes tools that read the remote head (Cursor PR base, gh defaults)
# target the old branch.
if [ -n "$(git -C "$DIR" remote get-url origin || true)" ]; then
  git -C "$DIR" remote set-head origin -a || echo "provision: WARN could not refresh origin/HEAD"
  echo "provision: local origin/HEAD -> $(git -C "$DIR" symbolic-ref --short refs/remotes/origin/HEAD || echo unknown)"
fi

# 3. dev ruleset (idempotent by name)
RS_NAMES="$(gh api "repos/$REPO/rulesets" --jq '.[].name' | tr '\n' ' ')"
case " $RS_NAMES " in
  *" dev "*) echo "provision: ruleset dev exists" ;;
  *)
    MAIN_RS_ID="$(gh api "repos/$REPO/rulesets" --jq '.[] | select(.name=="main-founders-only") | .id' | head -1)"
    [ -n "$MAIN_RS_ID" ] || { echo "error: ruleset main-founders-only not found; create it first" >&2; exit 2; }
    gh api "repos/$REPO/rulesets/$MAIN_RS_ID" > "$TMPD/main-ruleset.json"
    python3 - "$TMPD/main-ruleset.json" "$TMPD/dev-payload.json" <<'PY'
import json, sys
src, dst = sys.argv[1], sys.argv[2]
m = json.load(open(src))
rules = []
for r in m.get("rules") or []:
    nr = {"type": r["type"]}
    params = dict(r.get("parameters") or {})
    if r["type"] == "pull_request":
        params.pop("allowed_merge_methods", None)
        # MPH s6: approval concentrates at the release cut (dev -> main).
        # Feature PRs to dev are gated by CI + GGT audit + PRDS, not by a
        # founder review, so the dev clone carries no approval requirement.
        params["required_approving_review_count"] = 0
        params["dismiss_stale_reviews_on_push"] = False
        params["require_code_owner_review"] = False
        params["require_last_push_approval"] = False
    if params:
        nr["parameters"] = params
    rules.append(nr)
payload = {
    "name": "dev",
    "target": "branch",
    "enforcement": "active",
    "conditions": {"ref_name": {"include": ["refs/heads/dev"], "exclude": []}},
    "rules": rules,
}
open(dst, "w").write(json.dumps(payload))
PY
    if ! gh api -X POST "repos/$REPO/rulesets" --input "$TMPD/dev-payload.json" --jq '{id,name}' > "$TMPD/dev-ruleset.log" 2>&1; then
      echo "error: creating ruleset dev failed:" >&2
      cat "$TMPD/dev-ruleset.log" >&2
      exit 1
    fi
    echo "provision: ruleset dev created: $(cat "$TMPD/dev-ruleset.log")"
    ;;
esac

# 4. audit when the sibling script ships with this clone
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

# 3b. make main/dev undeletable (ruleset + classic protection, idempotent)
if [ -f "$SCRIPT_DIR/protect-long-lived-branches.sh" ]; then
  if REPO="$REPO" bash "$SCRIPT_DIR/protect-long-lived-branches.sh"; then
    echo "provision: main/dev protection ensured"
  else
    echo "provision: warning: main/dev protection not ensured (needs admin); run shared/bootstrap/scripts/protect-long-lived-branches.sh" >&2
  fi
fi

BTK_ROOT=""
for cand in "$SCRIPT_DIR/../../.." "$SCRIPT_DIR/../.."; do
  cand_abs="$(cd "$cand" && pwd)"
  if [ -f "$cand_abs/shared/bootstrap/scripts/audit-repo-gitflow.sh" ]; then
    BTK_ROOT="$cand_abs"
    break
  fi
done
if [ -n "$BTK_ROOT" ]; then
  bash "$BTK_ROOT/shared/bootstrap/scripts/audit-repo-gitflow.sh" --repo "$REPO" --require-dev
  exit $?
fi
echo "provision: done (audit script not found next to this script; run it separately)"
