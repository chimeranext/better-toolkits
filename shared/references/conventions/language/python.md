# Python language conventions

## Generated artifacts (never commit)

- `venv/` and `.venv/` — Python virtual environments (regenerable via
  `python -m venv` + install). Ignore and, across worktrees, treat as
  regenerable build artifacts (see `implement/branch-and-worktree.md`).
- `__pycache__/`, `*.pyc`, `*.pyo` — bytecode caches.
- `.pytest_cache/`, `.mypy_cache/`, `.ruff_cache/`, `.tox/`, `htmlcov/` —
  tool caches.

## Version control

- Track only source and lockfiles (`pyproject.toml`, `requirements*.txt`,
  `poetry.lock`, `Pipfile.lock`).
- Prefer `venv/`/`.venv/` in `.gitignore`; never force-add them.
- Across worktrees, symlink the virtualenv as a regenerable artifact (never
  source, never tracked files) per `implement/branch-and-worktree.md`.

## Lint and type baseline

CI (MegaLinter, `.mega-linter.yml`) runs these tools on changed Python files:

- **Blocking:** `flake8` with the repo `.flake8` config (`max-line-length = 120`) and `mypy`.
- **Advisory:** `black` formatting and `ruff` (`PYTHON_RUFF` is a disabled-error linter).
- **Known conflict:** `black` formats slices as `x[i - 3 : i]`, which `flake8` reports as E203.
  Keep the black format and add a targeted `# noqa: E203` on that line, or rewrite the
  expression so it has no arithmetic slice (for example `str.removeprefix`).

Write code that passes the blocking set before you commit:

- No unused imports.
- Annotate empty collections and ambiguous assignments (`mps: list[int] = []`).
- Do not reuse one name with two types in one scope; rename the second use.
- No Python linter runs in pre-commit yet, so run `flake8` and `mypy` yourself on every
  `.py` you add or change.

## Reference

- Generic symlink build-artifact policy:
  `toolkits/make-no-mistakes-toolkit/references/implement/branch-and-worktree.md`.
