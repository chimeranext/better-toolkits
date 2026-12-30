#!/usr/bin/env bash
# Smoke tests for make-* wrapper scripts: help, syntax, twins, dry-run wiring.
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
ROOT="$(cd "$HERE/../../../.." && pwd)"
DETECT="$ROOT/shared/hooks/makefile-scripts/detect.py"
ADAPTER="$ROOT/shared/hooks/makefile-scripts/adapters/pre-commit.sh"
pass=0
fail=0

ok() {
  pass=$((pass + 1))
}

bad() {
  echo "FAIL $1"
  fail=$((fail + 1))
}

# 1. Every root .sh wrapper has a .ps1 twin and passes bash -n and --help.
for sh in "$ROOT"/scripts/make-*.sh; do
  name="$(basename "$sh")"
  twin="$ROOT/scripts/${name%.sh}.ps1"
  if [[ -f "$twin" ]]; then ok; else bad "missing Windows twin for $name"; fi
  if bash -n "$sh"; then ok; else bad "bash -n failed for $name"; fi
  if out="$("$sh" --help)" && [[ -n "$out" ]]; then ok; else bad "--help failed for $name"; fi
done

# 2. Every heimdall .sh wrapper passes bash -n and --help.
for sh in "$ROOT"/shared/heimdall/scripts/make-*.sh; do
  name="$(basename "$sh")"
  if bash -n "$sh"; then ok; else bad "bash -n failed for heimdall/$name"; fi
  if out="$("$sh" --help)" && [[ -n "$out" ]]; then ok; else bad "--help failed for heimdall/$name"; fi
done

# 3. PowerShell twins forward args to the bash script when pwsh is available.
pwsh_bin="$(command -v pwsh || true)"
if [[ -n "$pwsh_bin" ]]; then
  for ps in "$ROOT"/scripts/make-*.ps1; do
    name="$(basename "$ps")"
    if out="$(pwsh -NoProfile -File "$ps" --help)" && [[ -n "$out" ]]; then
      ok
    else
      bad "--help failed for $name"
    fi
  done
fi

# 4. Every recipe script path in both root Makefiles exists.
if python3 - "$ROOT" <<'PY'
import re
import sys
from pathlib import Path

root = Path(sys.argv[1])
for name in ("Makefile", "Makefile.windows"):
    text = (root / name).read_text(encoding="utf-8")
    for line in text.splitlines():
        if not line.startswith("\t"):
            continue
        m = re.search(r"((?:\./)?scripts/make-[\w.-]+\.(?:sh|ps1))", line)
        if not m:
            continue
        rel = m.group(1).lstrip("./")
        if not (root / rel).is_file():
            print(f"missing: {name}: {rel}")
            sys.exit(1)
PY
then
  ok
else
  bad "Makefile recipe script reference missing"
fi

# 5. Dry-run every migrated target (no side effects).
ROOT_TARGETS="help local-detect local-audit local-propose local-install local-verify doctor verify setup repo-audit repo-setup"
for t in $ROOT_TARGETS; do
  if out="$(make -C "$ROOT" -n REPO=example/repo "$t")"; then ok; else bad "make -n $t failed"; fi
done
HEIM_TARGETS="install typecheck test review-ci review-diff review-pr dry-run-fixture dry-run-pr image image-dry-run clean"
for t in $HEIM_TARGETS; do
  if out="$(make -C "$ROOT/shared/heimdall" -n "$t")"; then ok; else bad "make -n heimdall/$t failed"; fi
done

# 6. Detector passes on the repository and adapter honors the opt-out.
if python3 "$DETECT" --root "$ROOT"; then ok; else bad "detector failed on repository"; fi
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT
printf 'bad:\n\techo inline\n' >"$TMP/Makefile"
if (cd "$TMP" && bash "$ADAPTER"); then
  bad "adapter allowed an inline recipe"
else
  ok
fi
if (cd "$TMP" && MNM_DISABLE_MAKEFILE_SCRIPTS_HOOK=1 bash "$ADAPTER"); then
  ok
else
  bad "adapter opt-out failed"
fi

echo "pass=$pass fail=$fail"
[[ "$fail" -eq 0 ]]
