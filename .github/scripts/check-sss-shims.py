#!/usr/bin/env python3
"""SSS (Slim Shim Skills) gate — placement, link, and shim body shape.

Rule enforced on the final tree (creation order is a process rule: the
protocol is relocated to `toolkits/<tk>/references/<name>/protocol.md`
before the `SKILL.md` shim body is created; final-tree state is what a
gate can verify):

1. `references/<name>/protocol.md` exists at the toolkit root.
2. The shim body links to that protocol path and the href resolves to it.
3. The body is exactly: a `#` title paragraph plus one pointer paragraph
   containing the protocol link and `(protocol SSOT)`. No other content
   lives in the shim; content lives in the protocol.

Legacy violations are grandfathered through a shrink-only baseline
(`sss-shims-baseline.txt`, lines `<toolkit>:<skill>`): CI fails only on
violations NOT in the baseline. Fixing a baselined skill is a shrink and
always welcome; adding entries is reviewed as new debt. Regenerate the
baseline with `--write-baseline` after a deliberate, reviewed cleanup.

Scope: flat skills plus one level of family nesting under
`toolkits/*/skills/`, mirroring `check-skills-catalog.py`.
"""

from __future__ import annotations

import argparse
import pathlib
import re

LINK_RE = re.compile(r"\]\(([^)]*protocol\.md)\)")
FM_RE = re.compile(r"^---\n.*?\n---\n(.*)$", re.S)


def collect_skills(toolkits_dir: pathlib.Path):
    """Yield (toolkit_dir, skill_id, skill_dir); mirrors catalog collector."""
    out = []
    if not toolkits_dir.is_dir():
        return out
    for tk in sorted(toolkits_dir.iterdir()):
        skills_dir = tk / "skills"
        if not tk.is_dir() or not skills_dir.is_dir():
            continue
        for entry in sorted(skills_dir.iterdir()):
            if not entry.is_dir():
                continue
            if (entry / "SKILL.md").exists():
                out.append((tk, entry.name, entry))
                continue
            for child in sorted(entry.iterdir()):
                if child.is_dir() and (child / "SKILL.md").exists():
                    out.append((tk, f"{entry.name}/{child.name}", child))
    return out


def check_skill(tk: pathlib.Path, skill_id: str, skill_dir: pathlib.Path) -> list[str]:
    reasons: list[str] = []
    protocol = tk / "references" / skill_id / "protocol.md"
    if not protocol.exists():
        reasons.append("missing-protocol")
    md = (skill_dir / "SKILL.md").read_text(encoding="utf-8")
    match = FM_RE.match(md)
    body = match.group(1).strip() if match else ""
    paragraphs = [p.strip() for p in re.split(r"\n\s*\n", body) if p.strip()]

    link = LINK_RE.search(md)
    if not link:
        reasons.append("missing-protocol-link")
    else:
        href = link.group(1)
        resolved = (skill_dir / href).resolve()
        if not resolved.exists() or resolved != protocol.resolve():
            reasons.append("bad-protocol-link")

    shape_ok = (
        len(paragraphs) == 2
        and paragraphs[0].startswith("# ")
        and "protocol SSOT" in paragraphs[1]
        and bool(link)
        and link.group(0) in paragraphs[1]
    )
    if not shape_ok:
        reasons.append("body-shape")
    return reasons


def load_baseline(path: pathlib.Path) -> set[str]:
    if not path.exists():
        return set()
    entries = set()
    for line in path.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if line and not line.startswith("#"):
            entries.add(line)
    return entries


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--root", default=".", help="repo root (default: cwd)")
    ap.add_argument(
        "--baseline",
        default=".github/scripts/sss-shims-baseline.txt",
        help="shrink-only baseline file, relative to root",
    )
    ap.add_argument(
        "--write-baseline",
        action="store_true",
        help="write current violations to the baseline and exit 0",
    )
    args = ap.parse_args(argv)
    root = pathlib.Path(args.root).resolve()
    baseline_path = root / args.baseline

    violations: dict[str, list[str]] = {}
    total = 0
    for tk, skill_id, skill_dir in collect_skills(root / "toolkits"):
        total += 1
        reasons = check_skill(tk, skill_id, skill_dir)
        if reasons:
            violations[f"{tk.name}:{skill_id}"] = reasons

    if args.write_baseline:
        lines = [
            "# SSS shrink-only baseline — legacy violations grandfathered.",
            "# Regenerate only after a reviewed cleanup:",
            "#   python3 .github/scripts/check-sss-shims.py --write-baseline",
            "# Entries may shrink; new entries are new debt and need review.",
            *sorted(violations),
        ]
        baseline_path.write_text("\n".join(lines) + "\n", encoding="utf-8")
        print(f"sss-shims: baseline written ({len(violations)} entries, {total} skills scanned)")
        return 0

    baseline = load_baseline(baseline_path)
    new = {k: v for k, v in violations.items() if k not in baseline}
    stale = baseline - set(violations)
    print(
        f"sss-shims: {total} skills, {len(new)} new violation(s), "
        f"{len(violations) - len(new)} baselined, {len(stale)} stale baseline entr(ies) fixable"
    )
    if new:
        for skill_id in sorted(new):
            print(f"  NEW {skill_id}: {','.join(new[skill_id])}")
        print("sss-shims: FAIL — fix the skill or justify a baseline entry in review")
        return 1
    print("sss-shims: OK (shrink-only baseline holds)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
