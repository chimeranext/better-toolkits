#!/usr/bin/env bash
# Smoke-test detect-repo-default-branch.sh against this checkout.
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../../../.." && pwd)"
SCRIPT="$ROOT/toolkits/make-no-mistakes-toolkit/scripts/detect-repo-default-branch.sh"
cd "$ROOT"

fail() {
  echo "FAIL: $*" >&2
  exit 1
}

DEFAULT="$("$SCRIPT")"
[ -n "$DEFAULT" ] || fail "detector printed an empty default branch"

GH_DEFAULT="$(gh repo view --json defaultBranchRef --jq '.defaultBranchRef.name')"
GIT_DEFAULT="$(git symbolic-ref --short refs/remotes/origin/HEAD)"
GIT_DEFAULT="${GIT_DEFAULT#origin/}"

[ "$DEFAULT" = "$GH_DEFAULT" ] || fail "detector=$DEFAULT defaultBranchRef=$GH_DEFAULT"
[ "$DEFAULT" = "$GIT_DEFAULT" ] || fail "detector=$DEFAULT origin/HEAD=$GIT_DEFAULT"
[ "$DEFAULT" != "main" ] || [ "$GH_DEFAULT" = "main" ] || fail "detector assumed main"

echo "PASS: default branch is ${DEFAULT} (defaultBranchRef and origin/HEAD agree)"
