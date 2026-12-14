#!/usr/bin/env python3
"""CI gate: scan toolkit/shared skills, fail on score > 50 (HIGH+).

Usage: python3 .github/scripts/skillspector-gate.py [--no-llm] [--changed-only [BASE]]

Default scans every skill (full mode: on demand and on main). PR jobs pass
--changed-only <base-sha> so only skills changed against the base scan.
Changed-only runs still write SARIF locally. Callers must not upload a
partial SARIF: GitHub closes alerts that are absent from an upload.

- Respects each skill's committed `.skillspector-baseline.yaml` (accepted,
  human-reviewed findings don't count).
- Always writes SARIF to skillspector-report.sarif for upload.
- Prints a compact score table; exits 1 listing every offending skill.
"""

import argparse
import json
# subprocess is required to run the real scanner CLI (bandit B404).
import subprocess  # nosec
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
REPORT = ROOT / "skillspector-report.sarif"
THRESHOLD = 50

# Literal rule descriptions from the official SkillSpector README (NVIDIA/skillspector).
# Included so a finding is self-explanatory in CI logs/SARIF: the rule id alone
# (e.g. "TR2") was not evident enough. TR1/TR2/TR3 are the Trigger Abuse family.
RULE_DESCRIPTIONS = {
    "TR1": (
        "Trigger Abuse — Overly Broad Trigger (MEDIUM): "
        "trigger patterns matching common words"
    ),
    "TR2": (
        "Trigger Abuse — Shadow Command Trigger (HIGH): "
        "triggers that shadow built-in commands or other skills"
    ),
    "TR3": (
        "Trigger Abuse — Keyword Baiting Trigger (MEDIUM): "
        "generic triggers designed to maximize activation"
    ),
}

ARGS = [a for a in sys.argv[1:] if a != "--python"]


def skill_dirs(root: Path = ROOT) -> list[Path]:
    out = []
    for base in (root / "toolkits", root / "shared"):
        skills = base / "skills" if base.name == "shared" else None
        if skills and skills.is_dir():
            out += sorted(p for p in skills.iterdir() if p.is_dir())
        elif base.is_dir():
            for tk in sorted(base.iterdir()):
                s = tk / "skills"
                if s.is_dir():
                    out += sorted(p for p in s.iterdir() if p.is_dir())
    return out


def changed_skill_dirs(root: Path, base: str) -> list[Path]:
    """Skill dirs with at least one changed file in `base...HEAD`."""
    proc = subprocess.run(  # nosec - fixed args, trusted base from workflow
        ["git", "-C", str(root), "diff", "--name-only", f"{base}...HEAD"],
        capture_output=True,
        text=True,
        check=False,
    )
    if proc.returncode != 0:
        raise RuntimeError(f"git diff {base}...HEAD failed: {proc.stderr.strip()[:300]}")
    changed = [line.strip() for line in proc.stdout.splitlines() if line.strip()]
    out = []
    for d in skill_dirs(root):
        rel = d.relative_to(root).as_posix()
        if any(c == rel or c.startswith(rel + "/") for c in changed):
            out.append(d)
    return out


def scan(d: Path, extra: list[str]) -> dict:
    baseline = d / ".skillspector-baseline.yaml"
    cmd = ["skillspector", "scan", str(d), "--format", "json"]
    if baseline.exists():
        cmd += ["--baseline", str(baseline)]
    cmd += extra
    # cmd is built from fixed args/paths, not untrusted input (bandit B603).
    r = subprocess.run(  # nosec
        cmd, capture_output=True, text=True
    )
    try:
        return json.loads(r.stdout or "{}")
    except json.JSONDecodeError:
        return {"_error": (r.stderr or r.stdout or "unparseable output")[:300]}


def main() -> int:
    parser = argparse.ArgumentParser(description="SkillSpector gate")
    parser.add_argument("--changed-only", nargs="?", const="origin/dev", default=None, metavar="BASE")
    parser.add_argument("--no-llm", action="store_true")
    parsed, extra = parser.parse_known_args(ARGS)
    if parsed.no_llm:
        extra = ["--no-llm", *extra]
    if parsed.changed_only:
        dirs = changed_skill_dirs(ROOT, parsed.changed_only)
        print(f"changed-only vs {parsed.changed_only}: {len(dirs)} skill(s)")
    else:
        dirs = skill_dirs(ROOT)
    bad: list[tuple[int, str]] = []
    rows: list[tuple[int, str, str]] = []
    sarif_runs: list[dict] = []
    for d in dirs:
        try:
            rel = d.relative_to(ROOT).as_posix()
        except ValueError:
            rel = d.as_posix()
        rep = scan(d, extra)
        if "_error" in rep:
            print(f"ERROR {rel}: {rep['_error']}")
            bad.append((999, rel + " (scan error)"))
            continue
        ra = rep.get("risk_assessment", {})
        score, sev = ra.get("score", 0), ra.get("severity", "?")
        rows.append((score, sev, rel))
        if score > THRESHOLD:
            bad.append((score, rel))
        for i in rep.get("issues", []):
            loc = i.get("location", {}) or {}
            rule_id = i.get("id", "?")
            rule_desc = RULE_DESCRIPTIONS.get(rule_id, "")
            severity = i.get("severity", "")
            if rule_desc:
                print(f"  [{rule_id}] {rule_desc}")
                finding_text = str(i.get("finding", i.get("message", "")))[:200]
                loc_s = f"{rel}/{loc.get('file', '')}:{loc.get('start_line', 1)}"
                print(f"      at {loc_s} — {finding_text}")
            finding_text = str(i.get("finding", i.get("message", "")))[:200]
            msg = f"{rel}: {i.get('category', '')} — {finding_text}"
            if rule_desc:
                msg += f" | {rule_desc}"
            sarif_runs.append(
                {
                    "ruleId": rule_id,
                    "level": "error"
                    if severity in ("HIGH", "CRITICAL")
                    else "warning",
                    "message": {"text": msg},
                    "locations": [
                        {
                            "physicalLocation": {
                                "artifactLocation": {
                                    "uri": f"{rel}/{loc.get('file', '')}"
                                },
                                "region": {"startLine": loc.get("start_line", 1)},
                            }
                        }
                    ],
                }
            )
    print(f"{'score':>5}  sev      skill")
    for score, sev, rel in sorted(rows):
        print(f"{score:>5}  {sev:<8} {rel}")
    with open(REPORT, "w") as f:
        json.dump(
            {
                "version": "2.1.0",
                "$schema": "https://json.schemastore.org/sarif-2.1.0.json",
                "runs": [
                    {
                        "tool": {"driver": {"name": "SkillSpector"}},
                        "results": sarif_runs,
                    }
                ],
            },
            f,
        )
    if bad:
        print("\nBLOCKED (score > 50):")
        for score, rel in sorted(bad, reverse=True):
            print(f"  {score} {rel}")
        return 1
    print(f"\nOK: {len(rows)} skills, none above {THRESHOLD}.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
