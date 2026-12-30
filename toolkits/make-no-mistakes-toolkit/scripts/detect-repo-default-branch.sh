#!/usr/bin/env bash
# Resolve the repository default branch from GitHub defaultBranchRef AND origin/HEAD.
# Fail closed when either source is missing or the two disagree.
# Used by /ready-to-review-mergeable before opening a draft PR and before Ready.
#
# Exit 0: prints the bare default branch name (example: dev)
# Exit 1: missing source, mismatch, or PR base is not the default branch
# Exit 2: usage / missing tools
set -euo pipefail

usage() {
  cat <<'USAGE'
usage: detect-repo-default-branch.sh [--repo OWNER/REPO] [--check-pr NUMBER] [--allow-stack]
Print the repo default branch after checking defaultBranchRef and origin/HEAD.
--check-pr also requires the PR base to equal that default, unless --allow-stack.
USAGE
}

REPO=""
CHECK_PR=""
ALLOW_STACK=0

while [ $# -gt 0 ]; do
  case "$1" in
    --repo) REPO="$2"; shift 2 ;;
    --check-pr) CHECK_PR="$2"; shift 2 ;;
    --allow-stack) ALLOW_STACK=1; shift ;;
    -h|--help) usage; exit 0 ;;
    *) echo "unknown arg: $1" >&2; usage; exit 2 ;;
  esac
done

have_cmd() {
  local found
  found="$(command -v "$1")" || return 1
  [ -n "$found" ]
}

if ! have_cmd git; then
  echo "detect-repo-default-branch: git is required" >&2
  exit 2
fi
if ! have_cmd gh; then
  echo "detect-repo-default-branch: gh is required" >&2
  exit 2
fi

GH_ARGS=(repo view --json defaultBranchRef --jq '.defaultBranchRef.name')
if [ -n "$REPO" ]; then
  GH_ARGS=(repo view "$REPO" --json defaultBranchRef --jq '.defaultBranchRef.name')
fi

GH_DEFAULT="$(gh "${GH_ARGS[@]}")"
if [ -z "$GH_DEFAULT" ] || [ "$GH_DEFAULT" = "null" ]; then
  echo "detect-repo-default-branch: gh defaultBranchRef is empty" >&2
  exit 1
fi

if ! GIT_HEAD="$(git symbolic-ref --short refs/remotes/origin/HEAD)"; then
  echo "detect-repo-default-branch: origin/HEAD is unset; refuse to assume main" >&2
  exit 1
fi
GIT_DEFAULT="${GIT_HEAD#origin/}"
if [ -z "$GIT_DEFAULT" ]; then
  echo "detect-repo-default-branch: origin/HEAD did not yield a branch name" >&2
  exit 1
fi

if [ "$GH_DEFAULT" != "$GIT_DEFAULT" ]; then
  echo "detect-repo-default-branch: mismatch defaultBranchRef=${GH_DEFAULT} origin/HEAD=${GIT_DEFAULT}" >&2
  exit 1
fi

if [ -n "$CHECK_PR" ]; then
  VIEW_ARGS=(pr view "$CHECK_PR" --json baseRefName --jq '.baseRefName')
  if [ -n "$REPO" ]; then
    VIEW_ARGS=(pr view "$CHECK_PR" --repo "$REPO" --json baseRefName --jq '.baseRefName')
  fi
  PR_BASE="$(gh "${VIEW_ARGS[@]}")"
  if [ -z "$PR_BASE" ] || [ "$PR_BASE" = "null" ]; then
    echo "detect-repo-default-branch: PR #${CHECK_PR} base is empty" >&2
    exit 1
  fi
  if [ "$PR_BASE" != "$GH_DEFAULT" ] && [ "$ALLOW_STACK" -ne 1 ]; then
    echo "detect-repo-default-branch: PR #${CHECK_PR} base=${PR_BASE} default=${GH_DEFAULT}" >&2
    exit 1
  fi
fi

printf '%s\n' "$GH_DEFAULT"
