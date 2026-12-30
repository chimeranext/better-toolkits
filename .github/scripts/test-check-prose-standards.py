#!/usr/bin/env python3
"""Negative/positive fixtures for check-prose-standards.py.

Builds a throwaway standards tree and runs the gate as a subprocess:
clean prose passes; a semicolon exceeds baseline 0 and fails; a baseline
entry covering the count passes; one more semicolon overflows it and
fails again; the excluded bilingual file is never scanned.
"""

from __future__ import annotations

import pathlib
import subprocess
import sys
import tempfile

SCRIPT = pathlib.Path(__file__).resolve().parent / "check-prose-standards.py"
STD_REL = pathlib.Path("shared/references/engineering-standards")


def write(root: pathlib.Path, name: str, text: str) -> None:
    path = root / STD_REL / name
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(text, encoding="utf-8")


def run_gate(root: pathlib.Path, baseline: pathlib.Path) -> subprocess.CompletedProcess:
    return subprocess.run(
        [sys.executable, str(SCRIPT), "--root", str(root), "--baseline", str(baseline)],
        capture_output=True,
        text=True,
        check=False,
    )


def main() -> int:
    failures = 0

    def check(label: str, proc: subprocess.CompletedProcess, expect: int, needle: str) -> None:
        nonlocal failures
        ok = proc.returncode == expect and needle in proc.stdout
        print(f"{'PASS' if ok else 'FAIL'} {label}: exit={proc.returncode} expected={expect}")
        if not ok:
            failures += 1
            print(proc.stdout)
            print(proc.stderr)

    with tempfile.TemporaryDirectory() as tmp:
        root = pathlib.Path(tmp)
        baseline = root / "baseline.txt"
        baseline.write_text("", encoding="utf-8")

        write(root, "clean.md", "# Clean standard\n\nThis file uses short sentences. It has no banned punctuation.\n")
        # Excluded bilingual file carries semicolons on purpose; gate must ignore it.
        write(root, "bilingual-issue-brief.md", "# Bilingue; ejemplo\n\nTexto; con punto y coma.\n")
        check("clean passes, excluded ignored", run_gate(root, baseline), 0, "ste-standards: OK")

        write(root, "dirty.md", "# Dirty standard\n\nThis sentence uses a semicolon; the linter bans it.\n")
        check("semicolon over baseline 0 fails", run_gate(root, baseline), 1, "dirty.md")

        key = (STD_REL / "dirty.md").as_posix()
        baseline.write_text(f"{key}: 1\n", encoding="utf-8")
        check("baseline covers one finding", run_gate(root, baseline), 0, "ste-standards: OK")

        write(root, "dirty.md", "# Dirty standard\n\nFirst clause; second clause; third clause.\n")
        check("overflow over baseline fails", run_gate(root, baseline), 1, "dirty.md")

    print(f"test-check-prose-standards: {'FAIL' if failures else 'OK'} ({failures} failure(s))")
    return 1 if failures else 0


if __name__ == "__main__":
    raise SystemExit(main())
