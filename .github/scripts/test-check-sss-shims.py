#!/usr/bin/env python3
"""Negative/positive fixtures for check-sss-shims.py (AFIF gate test).

Builds throwaway repo roots and runs the gate as a subprocess:
compliant skill passes; missing protocol fails; extra body paragraph
fails; baselined body-shape passes; baselined body-shape plus a missing
protocol still fails (baseline covers only listed skills).
"""

from __future__ import annotations

import pathlib
import subprocess
import sys
import tempfile

SCRIPT = pathlib.Path(__file__).resolve().parent / "check-sss-shims.py"


def make_skill(root: pathlib.Path, name: str, *, protocol: bool = True, extra_para: bool = False) -> None:
    tk = root / "toolkits" / "demo-toolkit"
    skill = tk / "skills" / name
    skill.mkdir(parents=True)
    extra = "\nAn extra paragraph that is not the pointer.\n" if extra_para else ""
    (skill / "SKILL.md").write_text(
        "---\n"
        f"name: {name}\n"
        "version: 0.1.0\n"
        "description: >\n"
        "  Demo skill.\n"
        "---\n"
        "\n"
        f"# {name}\n"
        "\n"
        f"Read and follow [`references/{name}/protocol.md`]"
        f"(../../references/{name}/protocol.md) (protocol SSOT). Scope: demo.\n"
        f"{extra}",
        encoding="utf-8",
    )
    if protocol:
        proto = tk / "references" / name
        proto.mkdir(parents=True)
        (proto / "protocol.md").write_text("# demo protocol (stub)\n", encoding="utf-8")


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

        make_skill(root, "good-skill")
        check("compliant passes", run_gate(root, baseline), 0, "sss-shims: OK")

        make_skill(root, "no-protocol-skill", protocol=False)
        check("missing protocol fails", run_gate(root, baseline), 1, "no-protocol-skill")
        (root / "toolkits/demo-toolkit/skills/no-protocol-skill").exists()

        make_skill(root, "chatty-skill", extra_para=True)
        check("extra paragraph is new violation", run_gate(root, baseline), 1, "chatty-skill")

        baseline.write_text("demo-toolkit:chatty-skill\n", encoding="utf-8")
        check("baselined body-shape passes, others still fail", run_gate(root, baseline), 1, "no-protocol-skill")

        # Fix the missing protocol; now only baselined debt remains.
        proto = root / "toolkits/demo-toolkit/references/no-protocol-skill"
        proto.mkdir(parents=True)
        (proto / "protocol.md").write_text("# now present\n", encoding="utf-8")
        check("baseline-only debt passes", run_gate(root, baseline), 0, "sss-shims: OK")

    print(f"test-check-sss-shims: {'FAIL' if failures else 'OK'} ({failures} failure(s))")
    return 1 if failures else 0


if __name__ == "__main__":
    raise SystemExit(main())
