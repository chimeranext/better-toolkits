#!/usr/bin/env python3
"""MfS detector: Makefile recipes must call versioned scripts only.

Doctrine: shared/references/engineering-standards/makefile-scripts-only.md

Exit codes:
  0 — allow (all recipe lines are script invocations, or no recipes)
  2 — deny (print violations to stderr)

CLI:
  python3 detect.py --makefile path/to/Makefile
  python3 detect.py --root path/to/repo   # every Makefile under root
  python3 detect.py --line $'\\t./scripts/foo.sh'  # single recipe line
"""

from __future__ import annotations

import argparse
import sys
from pathlib import Path

REASON = (
    "MfS — Makefile Scripts Only: each Make recipe must invoke a versioned "
    "script under scripts/ (e.g. ./scripts/foo.sh). No inline docker/pnpm/"
    "flock/echo/$(MAKE) recipes. See shared/references/engineering-standards/"
    "makefile-scripts-only.md"
)

# Allowed recipe forms (after optional leading @- or + and whitespace).
ALLOWED_PREFIXES = (
    "./scripts/",
    "scripts/",
    ".\\scripts\\",
    ".\\scripts/",
    "bash scripts/",
    "bash ./scripts/",
    "sh scripts/",
    "sh ./scripts/",
    "powershell -File scripts/",
    "powershell -NoProfile -File scripts/",
    "pwsh -File scripts/",
    "pwsh -NoProfile -File scripts/",
    # monorepo twin paths used by better-toolkits itself
    "bash shared/bootstrap/scripts/",
    "./shared/bootstrap/scripts/",
    "bash shared/",
    "./shared/",
    "powershell -File shared/",
    "powershell -NoProfile -File shared/",
)


def normalize_recipe(line: str) -> str | None:
    """Return recipe body or None if not a recipe line."""
    if not line.startswith("\t"):
        return None
    body = line[1:].strip()
    if not body or body.startswith("#"):
        return None
    # Make quiet/always prefixes
    while body[:1] in "@-+":
        body = body[1:].lstrip()
    return body


def is_allowed_recipe(body: str) -> bool:
    # Variable-only expansion that still must land on a script is not enough;
    # require an explicit scripts/ path in the recipe text.
    for prefix in ALLOWED_PREFIXES:
        if body.startswith(prefix):
            # must look like a script path (has a filename), not bare "scripts/"
            rest = body.removeprefix(prefix)
            if not rest or rest.startswith(" "):
                return False
            # first token is the script; allow args after
            return True
    # $(BETTER) / $(PROMPT) style still inline — deny
    return False


def audit_makefile(text: str, path: str = "<makefile>") -> list[str]:
    violations: list[str] = []
    for i, line in enumerate(text.splitlines(), 1):
        body = normalize_recipe(line)
        if body is None:
            continue
        if not is_allowed_recipe(body):
            violations.append(f"{path}:{i}: {body}")
    return violations


def find_makefiles(root: Path) -> list[Path]:
    out: list[Path] = []
    skip = {
        ".git",
        "node_modules",
        "dist",
        ".turbo",
        ".next",
        "vendor",
        ".agents",  # nested agent worktrees; primary Makefile is SSOT
        ".worktrees",
    }
    for p in root.rglob("Makefile"):
        if any(part in skip for part in p.parts):
            continue
        out.append(p)
    for p in root.rglob("Makefile.windows"):
        if any(part in skip for part in p.parts):
            continue
        out.append(p)
    return sorted(out)


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description=__doc__)
    g = ap.add_mutually_exclusive_group(required=True)
    g.add_argument("--makefile", type=Path, help="Audit one Makefile")
    g.add_argument("--root", type=Path, help="Audit every Makefile under root")
    g.add_argument("--line", help="Audit a single recipe line (include leading tab)")
    args = ap.parse_args(argv)

    violations: list[str] = []
    if args.line is not None:
        body = normalize_recipe(
            args.line if args.line.startswith("\t") else "\t" + args.line
        )
        if body is not None and not is_allowed_recipe(body):
            violations.append(f"<line>: {body}")
    elif args.makefile is not None:
        text = args.makefile.read_text(encoding="utf-8")
        violations.extend(audit_makefile(text, str(args.makefile)))
    else:
        root = args.root.resolve()
        for mf in find_makefiles(root):
            violations.extend(audit_makefile(mf.read_text(encoding="utf-8"), str(mf)))

    if violations:
        print(REASON, file=sys.stderr)
        for v in violations:
            print(f"  DENY {v}", file=sys.stderr)
        return 2
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
