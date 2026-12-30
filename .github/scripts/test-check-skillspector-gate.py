#!/usr/bin/env python3
"""Fixture tests for the SkillSpector gate changed-only mode.

Builds a throwaway git repo with three skills, changes one of them, and
asserts changed_skill_dirs maps the diff to exactly that skill dir.
Also asserts the full skill_dirs listing sees all three skills.
"""

from __future__ import annotations

import importlib.util
import pathlib
import subprocess
import tempfile

SCRIPT = pathlib.Path(__file__).resolve().parent / "skillspector-gate.py"
spec = importlib.util.spec_from_file_location("skillspector_gate", SCRIPT)
gate = importlib.util.module_from_spec(spec)
spec.loader.exec_module(gate)


def g(args: list[str], cwd: pathlib.Path) -> None:
    proc = subprocess.run(["git", *args], cwd=cwd, capture_output=True, text=True, check=False)
    if proc.returncode != 0:
        raise AssertionError(f"git {' '.join(args)} failed: {proc.stderr.strip()[:300]}")


def main() -> int:
    failures = 0

    def check(label: str, cond: bool, detail: str = "") -> None:
        nonlocal failures
        print(f"{'PASS' if cond else 'FAIL'} {label} {detail}")
        if not cond:
            failures += 1

    with tempfile.TemporaryDirectory() as tmp:
        root = pathlib.Path(tmp)
        g(["init", "-b", "main", "."], root)
        g(["config", "user.email", "t@example.com"], root)
        g(["config", "user.name", "T"], root)
        skill_a = root / "toolkits/demo-toolkit/skills/alpha"
        skill_b = root / "toolkits/demo-toolkit/skills/beta"
        skill_c = root / "shared/skills/gamma"
        for d in (skill_a, skill_b, skill_c):
            d.mkdir(parents=True)
            (d / "SKILL.md").write_text(f"# {d.name}\n", encoding="utf-8")
        g(["add", "-A"], root)
        g(["commit", "-m", "base"], root)

        all_dirs = gate.skill_dirs(root)
        check("full listing sees all skills", len(all_dirs) == 3, f"got {len(all_dirs)}")

        none = gate.changed_skill_dirs(root, "HEAD")
        check("no diff means no changed skills", none == [], f"got {none}")

        (skill_a / "SKILL.md").write_text("# alpha changed\n", encoding="utf-8")
        g(["add", "-A"], root)
        g(["commit", "-m", "change alpha"], root)
        changed = gate.changed_skill_dirs(root, "HEAD~1")
        check("only the touched skill is selected", changed == [skill_a], f"got {changed}")

    print(f"test-check-skillspector-gate: {'FAIL' if failures else 'OK'} ({failures} failure(s))")
    return 1 if failures else 0


if __name__ == "__main__":
    raise SystemExit(main())
