#!/usr/bin/env python3
"""ASD-STE100 prose gate for engineering-standards (shrink-only baseline).

Norm: ASD-STE100 is the standard for English files. ESP-TS applies only
where a human explicitly declared a Spanish exception. The single declared
exception in this directory is `bilingual-issue-brief.md` (bilingual by
design, HITL ruling), excluded below.

For every other `shared/references/engineering-standards/*.md` file, run
the STE linter and compare its hard-violation count against the baseline
(`ste-standards-baseline.txt`, lines `<path>: <max hard count>`). CI fails
only when a file exceeds its baseline count. Fixing findings shrinks the
count and is always welcome; regenerate with `--write-baseline` after a
reviewed cleanup. New files start at baseline 0.
"""

from __future__ import annotations

import argparse
import json
import pathlib
import subprocess
import sys

REPO_ROOT = pathlib.Path(__file__).resolve().parents[2]
LINTER = REPO_ROOT / "shared/references/asd-ste100/scripts/asd-ste100-lint.py"
STANDARDS_REL = pathlib.Path("shared/references/engineering-standards")
EXCLUDED = {"bilingual-issue-brief.md"}  # HITL-declared bilingual exception


def hard_count(path: pathlib.Path) -> int:
    proc = subprocess.run(
        [sys.executable, str(LINTER), "--json", str(path)],
        capture_output=True,
        text=True,
        check=False,
    )
    try:
        data = json.loads(proc.stdout)
    except json.JSONDecodeError as exc:
        detail = proc.stderr.strip()[-300:]
        raise RuntimeError(f"STE linter gave no JSON for {path}: {exc}; stderr: {detail}") from exc
    return int(data.get("hard_count", len(data.get("violations", []))))


def load_baseline(path: pathlib.Path) -> dict[str, int]:
    entries: dict[str, int] = {}
    if not path.exists():
        return entries
    for line in path.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if not line or line.startswith("#"):
            continue
        name, _, count = line.rpartition(":")
        entries[name.strip()] = int(count.strip())
    return entries


def scan(root: pathlib.Path) -> dict[str, int]:
    counts: dict[str, int] = {}
    standards_dir = root / STANDARDS_REL
    for path in sorted(standards_dir.glob("*.md")):
        if path.name in EXCLUDED:
            continue
        counts[path.relative_to(root).as_posix()] = hard_count(path)
    return counts


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--root", default=".", help="repo root (default: cwd)")
    ap.add_argument(
        "--baseline",
        default=".github/scripts/ste-standards-baseline.txt",
        help="shrink-only baseline file, relative to root",
    )
    ap.add_argument(
        "--write-baseline",
        action="store_true",
        help="write current hard counts to the baseline and exit 0",
    )
    args = ap.parse_args(argv)
    root = pathlib.Path(args.root).resolve()
    baseline_path = root / args.baseline
    counts = scan(root)

    if args.write_baseline:
        lines = [
            "# ASD-STE100 shrink-only baseline for engineering-standards.",
            "# Format: <path>: <max hard violations>. Regenerate only after a",
            "# reviewed cleanup: python3 .github/scripts/check-prose-standards.py --write-baseline",
            "# Counts may shrink; growth is new debt and needs review.",
            "# Excluded by HITL ruling: bilingual-issue-brief.md (bilingual by design).",
        ]
        lines += [f"{name}: {counts[name]}" for name in sorted(counts) if counts[name] > 0]
        baseline_path.write_text("\n".join(lines) + "\n", encoding="utf-8")
        total = sum(counts.values())
        print(f"ste-standards: baseline written ({total} hard violations across {len(counts)} files)")
        return 0

    baseline = load_baseline(baseline_path)
    violations = []
    stale = 0
    for name in sorted(counts):
        allowed = baseline.get(name, 0)
        if counts[name] > allowed:
            violations.append(f"{name}: {counts[name]} hard (baseline {allowed})")
        elif counts[name] < allowed:
            stale += 1
    total = sum(counts.values())
    print(
        f"ste-standards: {len(counts)} files, {total} hard violation(s), "
        f"{len(violations)} file(s) over baseline, {stale} stale entr(ies) fixable"
    )
    if violations:
        for item in violations:
            print(f"  OVER {item}")
        print("ste-standards: FAIL — fix the prose or justify a baseline bump in review")
        return 1
    print("ste-standards: OK (shrink-only baseline holds)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
