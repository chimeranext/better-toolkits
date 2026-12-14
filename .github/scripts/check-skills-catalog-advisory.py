#!/usr/bin/env python3
"""Post-commit advisory: same drift check, but never blocks the commit.

Exit is always 0. If the catalog drifted, print the fix recipe so the author
can run the sync and amend before pushing.
"""

from __future__ import annotations

# stdlib; used to run the sibling check (a fixed repo path, not user input),
# so no shell and no untrusted input reach subprocess.
import subprocess  # nosec B404
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
CHECK = ROOT / ".github" / "scripts" / "check-skills-catalog.py"


def main() -> int:
    # Runs the sibling check (fixed repo path); no shell, no user input.
    r = subprocess.run(  # nosec B603
        [sys.executable, str(CHECK)], capture_output=True, text=True
    )
    sys.stdout.write(r.stdout)
    sys.stderr.write(r.stderr)
    if r.returncode != 0:
        print(
            "tip: run .github/scripts/sync-skills-catalog.py, then "
            "'git add -A && git commit --amend --no-edit' before pushing.",
            file=sys.stderr,
        )
    return 0


if __name__ == "__main__":
    sys.exit(main())
