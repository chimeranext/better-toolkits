#!/usr/bin/env bash
# audit-repo-gitflow.sh — audit a repo against GGT (GitFlow + Trunk-based).
#
# Usage: bash shared/bootstrap/scripts/audit-repo-gitflow.sh --repo <owner/repo> [--require-dev]
# Option B: default branch is `dev` (integration); `main` exists as the
# protected trunk. Runs `--require-dev` to also assert `dev` exists.
# `--require-develop` remains accepted as a legacy alias.
set -u

REPO=""
REQUIRE_DEVELOP=0
while [ $# -gt 0 ]; do
	case "$1" in
	--repo)
		REPO="${2:-}"
		shift 2
		;;
	--require-dev|--require-develop)
		REQUIRE_DEVELOP=1
		shift
		;;
	*)
		echo "unknown arg: $1"
		exit 2
		;;
	esac
done
[ -n "$REPO" ] || {
	echo "usage: $0 --repo <owner/repo> [--require-dev]"
	exit 2
}

FAIL=0
check() {
	if [ "$2" = "PASS" ]; then echo "PASS  $1"; else
		echo "FAIL  $1 — $3"
		FAIL=1
	fi
}

DEFAULT=$(gh api "repos/$REPO" --jq .default_branch)
if [ "$DEFAULT" = "dev" ]; then
	check "default branch dev" PASS
else
	check "default branch dev" FAIL "default=$DEFAULT"
fi
# Local clone: origin/HEAD is fixed at clone time and does not follow later
# default-branch changes. Tools that resolve the PR base from the remote head
# (Cursor, some gh defaults) then target the old branch.
INSIDE=$(git rev-parse --is-inside-work-tree || true)
if [ "$INSIDE" = "true" ]; then
	LOCAL_URL=$(git remote get-url origin || true)
	case "$LOCAL_URL" in
	*"$REPO"*)
		LOCAL_HEAD=$(git symbolic-ref --short refs/remotes/origin/HEAD || true)
		if [ "$LOCAL_HEAD" = "origin/$DEFAULT" ]; then
			check "local origin/HEAD -> origin/$DEFAULT" PASS
		else
			check "local origin/HEAD -> origin/$DEFAULT" FAIL "got '${LOCAL_HEAD:-none}' in $PWD; run: git remote set-head origin -a"
		fi
		;;
	*)
		echo "INFO  local origin/HEAD not checked: this clone's origin is '${LOCAL_URL:-none}', not $REPO"
		;;
	esac
fi
if gh api "repos/$REPO/branches/main" --jq '.' >/tmp/opencode/ggt-main.json 2>&1; then
	check "main exists (trunk)" PASS
else
	check "main exists (trunk)" FAIL "missing"
fi
if [ "$REQUIRE_DEVELOP" -eq 1 ]; then
	if gh api "repos/$REPO/branches/dev" --jq '.' >/tmp/opencode/ggt-dev.json 2>&1; then
		check "dev exists" PASS
	else
		check "dev exists" FAIL "missing"
	fi
fi

SETTINGS=$(gh api "repos/$REPO" --jq '{sq:.allow_squash_merge, mc:.allow_merge_commit, rb:.allow_rebase_merge, dab:.delete_branch_on_merge}')
SQ=$(printf '%s' "$SETTINGS" | jq -r .sq)
MC=$(printf '%s' "$SETTINGS" | jq -r .mc)
RB=$(printf '%s' "$SETTINGS" | jq -r .rb)
DAB=$(printf '%s' "$SETTINGS" | jq -r .dab)
if [ "$SQ" = "false" ]; then
	check "allow_squash_merge=false" PASS
else
	check "allow_squash_merge=false" FAIL "sq=$SQ"
fi
if [ "$MC" = "true" ]; then
	check "allow_merge_commit=true" PASS
else
	check "allow_merge_commit=true" FAIL "mc=$MC"
fi
if [ "$RB" = "true" ]; then
	check "allow_rebase_merge=true" PASS
else
	check "allow_rebase_merge=true" FAIL "rb=$RB"
fi
if [ "$DAB" = "true" ]; then
	check "delete_branch_on_merge=true" PASS
else
	check "delete_branch_on_merge=true" FAIL "dab=$DAB"
fi

RSID=$(gh api "repos/$REPO/rulesets" --jq '.[] | select(.name=="main-founders-only") | .id' | head -1)
if [ -z "$RSID" ]; then
	check "main-founders-only ruleset" FAIL "missing"
else
	check "main-founders-only ruleset" PASS
	METHODS=$(gh api "repos/$REPO/rulesets/$RSID" --jq '[.rules[] | select(.type=="pull_request") | .parameters.allowed_merge_methods[]] | join(",")')
	if [ "$METHODS" = "merge" ]; then
		check "ruleset merge methods = merge only" PASS
	else
		check "ruleset merge methods = merge only" FAIL "methods=$METHODS"
	fi
	LIN=$(gh api "repos/$REPO/rulesets/$RSID" --jq '[.rules[] | select(.type=="required_linear_history")] | length')
	if [ "$LIN" = "0" ]; then
		check "no required_linear_history" PASS
	else
		check "no required_linear_history" FAIL "linear=$LIN"
	fi
	CTX=$(gh api "repos/$REPO/rulesets/$RSID" --jq '[.rules[] | select(.type=="required_status_checks") | .parameters.required_status_checks[]] | length')
	if [ "$CTX" != "0" ]; then
		check "main required status checks present" PASS
	else
		check "main required status checks present" FAIL "contexts=0"
	fi
	DEL=$(gh api "repos/$REPO/rulesets/$RSID" --jq '[.rules[] | select(.type=="deletion")] | length')
	if [ "$DEL" != "0" ]; then
		check "main ruleset deletion rule" PASS
	else
		check "main ruleset deletion rule" FAIL "missing"
	fi
	BYP=$(gh api "repos/$REPO/rulesets/$RSID" --jq '[.bypass_actors[] | select(.actor_type=="OrganizationAdmin")] | length')
	if [ "$BYP" != "0" ]; then
		check "main bypass is OrganizationAdmin" PASS
	else
		check "main bypass is OrganizationAdmin" FAIL "actors=$BYP"
	fi
fi

# MPH s7: a review-gated branch needs CODEOWNERS with a team owner.
COFILE=""
if [ -f .github/CODEOWNERS ]; then
	COFILE=.github/CODEOWNERS
elif [ -f CODEOWNERS ]; then
	COFILE=CODEOWNERS
fi
if [ -n "$COFILE" ] && grep -Eq '@[^/[:space:]]+/[^[:space:]]+' "$COFILE"; then
	check "CODEOWNERS references a team" PASS
else
	check "CODEOWNERS references a team" FAIL "cofile=$COFILE"
fi

# MPH s6: approvals concentrate at the release cut (dev -> main); the dev
# ruleset SHALL NOT require approving reviews.
DEVID=$(gh api "repos/$REPO/rulesets" --jq '.[] | select(.name=="dev") | .id' | head -1)
if [ -n "$DEVID" ]; then
	DEVCOUNT=$(gh api "repos/$REPO/rulesets/$DEVID" --jq '[.rules[] | select(.type=="pull_request") | .parameters.required_approving_review_count] | first // 0')
	if [ "$DEVCOUNT" = "0" ]; then
		check "dev ruleset needs no approval" PASS
	else
		check "dev ruleset needs no approval" FAIL "count=$DEVCOUNT"
	fi
	DEVCTX=$(gh api "repos/$REPO/rulesets/$DEVID" --jq '[.rules[] | select(.type=="required_status_checks") | .parameters.required_status_checks[]] | length')
	if [ "$DEVCTX" != "0" ]; then
		check "dev required status checks present" PASS
	else
		check "dev required status checks present" FAIL "contexts=0"
	fi
	DEVDEL=$(gh api "repos/$REPO/rulesets/$DEVID" --jq '[.rules[] | select(.type=="deletion")] | length')
	if [ "$DEVDEL" != "0" ]; then
		check "dev ruleset deletion rule" PASS
	else
		check "dev ruleset deletion rule" FAIL "missing"
	fi
fi

echo "---"
RSID=$(gh api "repos/$REPO/rulesets" --jq '.[] | select(.name=="Never delete main or dev") | .id' | head -1)
if [ -z "$RSID" ]; then
	check "long-lived ruleset Never delete main or dev" FAIL "missing"
else
	check "long-lived ruleset Never delete main or dev" PASS
	BYPASS=$(gh api "repos/$REPO/rulesets/$RSID" --jq '.bypass_actors | length')
	if [ "$BYPASS" = "0" ]; then
		check "long-lived ruleset no bypass actors" PASS
	else
		check "long-lived ruleset no bypass actors" FAIL "bypass=$BYPASS"
	fi
fi
for b in main dev; do
	if DEL=$(gh api "repos/$REPO/branches/$b/protection" --jq '.allow_deletions.enabled'); then
		if [ "$DEL" = "false" ]; then
			check "$b classic protection no deletions" PASS
		else
			check "$b classic protection no deletions" FAIL "allow_deletions=$DEL"
		fi
	else
		check "$b classic protection" FAIL "missing"
	fi
done
[ "$FAIL" -eq 0 ] && {
	echo "GGT audit: ALL PASS"
	exit 0
}
echo "GGT audit: FAILURES"
exit 1
