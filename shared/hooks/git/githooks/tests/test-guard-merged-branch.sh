#!/usr/bin/env bash
#
# Tests for shared/hooks/git/githooks/guard-merged-branch.sh
#
# Execution: bash shared/hooks/git/githooks/tests/test-guard-merged-branch.sh
#
# La guard central se verifica contra repos git reales (sandbox temporales):
#   R0   main working tree -> abort
#   R1   protected branch (main/dev) -> abort
#   R2   branch mergeada por patch-equivalence y limpia -> abort
#   R2'  rama nueva desde origin/dev con trabajo sin commitear -> permitida
#   R2'' rama con commit único (no mergeado) -> permitida

set -u

GUARD="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)/guard-merged-branch.sh"
PASS=0
FAIL=0
FAILED_DESC=()

say_ok() { echo "ok  - $1"; }
say_fail() { echo "FAIL - $1"; }

# Log del guard FUERA de cualquier repo sandbox (si quedara dentro, ensuciaría
# el árbol y el guard vería 'dirty', invalidando el caso R2 limpio).
GUARD_LOG="${TMPDIR:-/tmp}/guard-merged-branch-test.log"

# check <dir> <expected_exit> <desc>
check() {
  local dir="$1" expected="$2" desc="$3"
  local got
  ( cd "$dir" && bash "$GUARD" pre-commit > "$GUARD_LOG" 2>&1 )
  got=$?
  if [[ "$got" -eq "$expected" ]]; then
    PASS=$((PASS + 1)); say_ok "$desc (exit $got)"
  else
    FAIL=$((FAIL + 1)); say_fail "$desc (esperado $expected, got $got)"
    FAILED_DESC+=("$desc")
  fi
}

# make_repo <dir> -> crea repo con origin y dev, main working tree en dev.
make_repo() {
  local sb="$1"
  local main="$sb/main" origin="$sb/origin.git"
  git init -q -b dev "$main"
  git -C "$main" config user.email t@example.com
  git -C "$main" config user.name test
  git init -q --bare "$origin"
  git -C "$main" remote add origin "$origin"
  printf 'base\n' > "$main/readme.md"
  git -C "$main" add readme.md
  git -C "$main" commit -qm initial
  git -C "$main" push -q origin dev
  echo "$main"
}

# --- R0: main working tree -> abort ----------------------------------------
t0() {
  local sb main
  sb="$(mktemp -d)"
  main="$(make_repo "$sb")"
  check "$main" 1 "R0 main working tree aborta"
  rm -rf "$sb"
}

# --- R1: protected branch (main) -> abort -----------------------------------
t1() {
  local sb main
  sb="$(mktemp -d)"
  main="$(make_repo "$sb")"
  git -C "$main" branch main dev
  git -C "$main" worktree add -q "$sb/wt-main" main
  check "$sb/wt-main" 1 "R1 branch protegida (main) aborta"
  rm -rf "$sb"
}

# --- R2: mergeada por patch-equivalence y limpia -> abort --------------------
t2() {
  local sb main
  sb="$(mktemp -d)"
  main="$(make_repo "$sb")"
  git -C "$main" worktree add -q "$sb/wt-feat" -b feat/x origin/dev
  printf 'feat\n' > "$sb/wt-feat/feat.txt"
  git -C "$sb/wt-feat" add feat.txt
  git -C "$sb/wt-feat" commit -qm feat
  git -C "$sb/wt-feat" push -q origin feat/x

  # llevar el mismo cambio a dev (patch-equivalence): mergear feat/x en dev
  git -C "$main" fetch -q origin
  git -C "$main" merge -q --no-ff "origin/feat/x" -m merge-feat
  git -C "$main" push -q origin dev
  git -C "$sb/wt-feat" fetch -q origin   # refrescar origin/dev local

  check "$sb/wt-feat" 1 "R2 rama mergeada (patch-equivalence) limpia aborta"
  rm -rf "$sb"
}

# --- R2': rama nueva desde origin/dev con trabajo sin commitear -> permitida --
t3() {
  local sb main
  sb="$(mktemp -d)"
  main="$(make_repo "$sb")"
  git -C "$main" worktree add -q "$sb/wt-fresh" -b feat/fresh origin/dev
  printf 'wip\n' >> "$sb/wt-fresh/readme.md"   # sucio
  check "$sb/wt-fresh" 0 "R2' rama nueva sucia NO aborta"
  rm -rf "$sb"
}

# --- R2'': rama con commit único (no mergeado) -> permitida ----------------
t4() {
  local sb main
  sb="$(mktemp -d)"
  main="$(make_repo "$sb")"
  git -C "$main" worktree add -q "$sb/wt-unique" -b feat/unique origin/dev
  printf 'unique\n' > "$sb/wt-unique/unique.txt"
  git -C "$sb/wt-unique" add unique.txt
  git -C "$sb/wt-unique" commit -qm unique
  git -C "$sb/wt-unique" push -q origin feat/unique
  check "$sb/wt-unique" 0 "R2'' rama con commit único NO aborta"
  rm -rf "$sb"
}

t0
t1
t2
t3
t4

echo
echo "== total: $((PASS + FAIL)) (ok $PASS, fail $FAIL) =="
if [[ "$FAIL" -ne 0 ]]; then
  printf 'fallaron: %s\n' "${FAILED_DESC[@]}"
fi
[[ "$FAIL" -eq 0 ]]
