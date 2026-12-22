#!/usr/bin/env bash
# Synthetic allow/deny matrix for hooks/deny-delete-main-dev/detect.py
set -euo pipefail
DIR="$(cd "$(dirname "$0")/.." && pwd)"
DETECT="$DIR/detect.py"
pass=0
fail=0
TMPD="$(mktemp -d)"
trap 'rm -rf "$TMPD"' EXIT

# Fake gh so the merge cases are deterministic and offline.
mkdir -p "$TMPD/bin"
cat > "$TMPD/bin/gh" <<'FAKE'
#!/usr/bin/env bash
if [ "$1" = "pr" ] && [ "$2" = "view" ]; then
  if [ "${FAKE_GH_FAIL:-0}" = "1" ]; then exit 1; fi
  printf '{"headRefName":"%s"}\n' "${FAKE_HEAD:-feature/x}"
  exit 0
fi
exit 1
FAKE
chmod +x "$TMPD/bin/gh"

expect_deny() {
  local cmd="$1"
  if PATH="$TMPD/bin:$PATH" python3 "$DETECT" --command "$cmd" >"$TMPD/out.txt" 2>&1; then
    echo "FAIL expect deny: $cmd"
    fail=$((fail + 1))
  else
    pass=$((pass + 1))
  fi
}

expect_allow() {
  local cmd="$1"
  if PATH="$TMPD/bin:$PATH" python3 "$DETECT" --command "$cmd" >"$TMPD/out.txt" 2>&1; then
    pass=$((pass + 1))
  else
    echo "FAIL expect allow: $cmd"
    cat "$TMPD/out.txt"
    fail=$((fail + 1))
  fi
}

# Deny: deleting main/dev in every form
expect_deny 'git push origin --delete main'
expect_deny 'git push -d origin dev'
expect_deny 'git push origin :main'
expect_deny 'git push origin :refs/heads/dev'
expect_deny 'git push origin +main'
expect_deny 'git push --force origin dev'
expect_deny 'git push --mirror origin'
expect_deny 'git push --all origin'
expect_deny 'git push --prune origin'
expect_deny 'git -C /repo push origin --delete main'
expect_deny 'git push origin main:dev'
expect_deny 'echo x | xargs -n1 git push origin --delete dev'
expect_deny 'sh -c "git push origin --delete main"'
# shellcheck disable=SC2016  # the literal $() must reach the detector unexpanded
expect_deny '$(git push origin :dev)'

# Deny: gh api DELETE on refs/heads/main|dev
expect_deny 'gh api -X DELETE repos/o/r/git/refs/heads/main'
expect_deny 'gh api --method DELETE repos/o/r/git/refs/heads/dev'
expect_deny 'gh api repos/o/r/git/refs/heads/main -XDELETE'

# Deny: merging a PR whose head is main/dev, or an unverifiable head
FAKE_HEAD=main expect_deny 'gh pr merge 42'
FAKE_HEAD=dev expect_deny 'gh pr merge 7 --merge'
FAKE_GH_FAIL=1 expect_deny 'gh pr merge 42'
expect_deny 'gh pr merge'

# Allow: exact refs only, normal pushes, mentions
expect_allow 'git push --delete origin feature-main-cleanup'
expect_allow 'git push origin feature/dev'
expect_allow 'git push origin main'
expect_allow 'git push origin dev:dev'
expect_allow 'git pull --rebase'
expect_allow 'git log --grep push'
expect_allow 'echo "git push --delete main"'
expect_allow "echo 'git push origin :dev'"
expect_allow 'ls -la'
FAKE_HEAD=feature/x expect_allow 'gh pr merge 42 --merge'
expect_allow 'gh pr view 42'

echo "pass=$pass fail=$fail"
[ "$fail" -eq 0 ]
