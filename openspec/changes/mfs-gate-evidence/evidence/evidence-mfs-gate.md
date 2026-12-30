# Evidence — MfS gate (PR #270)

## Context

- Worktree: `.agents/worktrees/mfs`
- Branch: `feat/mfs-makefile-scripts-only` (base `dev`, PR #270)
- Model: `numes/deepseek/deepseek-v4.1-flash:free`
- Local commits only. No push, no CI trigger, and no merge.
- Base commit before gate: `1ce956f3`.
- Gate commits:
  - `adfd180e` `feat(mfs): wire detector into pre-commit`
  - `12512805` `fix(mfs): harden make wrapper scripts`
  - `ff7eceb4` `test(mfs): cover make wrappers with smoke tests`

## Issue anchor (controller action)

Command:

```bash
gh issue view 46 --json number,title,state,url
```

Result:

```json
{"number":46,"state":"CLOSED","title":"spike-recommend: config-first tracker + preserve GitHub Issues fallback","url":"https://github.com/chimeranext/better-toolkits/issues/46"}
```

Finding: PR #270 cites `(#46)` in the title. Issue #46 is closed and unrelated
to MfS. The PR body has no `Fixes #46` line.

Action for the controller: open or select the MfS issue. Update the
PR title and body with the matching anchor. The local agent did not edit the PR.

## 1. §2d stack scope

Command:

```bash
bash toolkits/make-no-mistakes-toolkit/scripts/check-pr-stack-scope.sh --repo chimeranext/better-toolkits --pr 270 --base dev
```

Result: `stack-scope check: PASS (no accidental superset/undeclared stack)` (exit 0).

## 2. §2b testing

Commands and results:

```bash
bash shared/hooks/makefile-scripts/tests/test-detect.sh
# pass=13 fail=0 (exit 0)

python3 shared/hooks/makefile-scripts/detect.py --root .
# exit 0

bash shared/hooks/makefile-scripts/tests/test-make-scripts.sh
# pass=88 fail=0 (exit 0)
```

`test-make-scripts.sh` is new. It checks these items:

- `bash -n` and `--help` for all 21 `make-*.sh` wrappers (10 root + 11 Heimdall).
- `--help` through `pwsh` for all 10 root `make-*.ps1` twins.
- Every recipe script path in `Makefile` and `Makefile.windows` exists.
- `make -n` for all 11 root targets and all 12 Heimdall targets.
- Detector exit 0 on the repository.
- Adapter denies an inline recipe and allows `MNM_DISABLE_MAKEFILE_SCRIPTS_HOOK=1`.

The test run prints one expected `DENY` line from the adapter negative case.

## 3. §2b security

Commands and results:

```bash
shellcheck scripts/make-*.sh shared/heimdall/scripts/make-*.sh shared/hooks/makefile-scripts/tests/*.sh shared/hooks/makefile-scripts/adapters/*.sh
# exit 0

git diff --name-only origin/dev...HEAD | grep -E '\.(sh|py|md|ps1|json|yaml|yml)$' | xargs python3 shared/scripts/lint/detect_code_smells.py
# code-smells summary: 0 finding(s), 0 HARD (exit 0)
```

Gate finding: `scripts/make-repo-audit.sh` sent stderr to a separate file
(`/tmp/mfs-gh-repo.err`). The script now captures `gh` output directly.
`scripts/make-setup.sh` now calls `make-prompt.sh` directly.
PowerShell twins now forward arguments and drop a no-op `HARNESS` line.

## 4. §2b governance

Commands and results:

```bash
python3 shared/references/asd-ste100/scripts/prose_gate.py markdown shared/references/engineering-standards/makefile-scripts-only.md
# exit 0

python3 shared/references/asd-ste100/scripts/prose_gate.py markdown shared/hooks/makefile-scripts/README.md
# exit 0

python3 shared/references/asd-ste100/scripts/prose_gate.py markdown openspec/changes/mfs-gate-evidence/evidence/evidence-mfs-gate.md
# exit 0

python3 .github/scripts/check-skills-catalog.py
# skills catalog OK (25 units) (exit 0)

python3 .github/scripts/check-prose-standards.py
# ste-standards: OK (shrink-only baseline holds) (exit 0)

openspec validate mfs-gate-evidence
# Change 'mfs-gate-evidence' is valid (exit 0)
```

Pre-commit also ran on each commit and passed the MfS hook
`makefile-scripts-only`, the code-smells hook, the prose baseline, and the
catalog checks.

The modified files `shared/references/engineering-standards/index.md` and the
two `toolkits/fractional-cto-toolkit/.../protocol.md` files have pre-existing
STE findings outside the shrink-only baseline. They are not new files. The CI
baseline gate passes (exit 0).

## 5. §2b liveness

Commands and results:

```bash
make help
# LOCAL (Part L): setup, local-detect, local-audit, local-propose, local-install, local-verify, doctor
# REPO (Part R): repo-audit (read-only), repo-setup (requiere admin y gh)
# exit 0

make -n REPO=example/repo help local-detect local-audit local-propose local-install local-verify doctor verify setup repo-audit repo-setup
# dry-run recipes only (exit 0)
```

The `test-make-scripts.sh` run also did `make -n` for all 12 Heimdall targets
and `--help` for every wrapper. No target had side effects.

## 6. §3 remote review (local substitute)

Command:

```bash
cd shared/heimdall
bun install --frozen-lockfile
bun run src/cli/review.ts diff --base origin/dev
```

Result:

- Verdict: `APPROVE`
- Confidence: `5/5` (`5.00/5.00`)
- Inline findings: `0`
- Mode: dry-run, not posted to GitHub.
- `reviewPosted=true` in the engine log means the review completed. It did not
  post to GitHub.
- Warnings: NIM catalog anchor is older than 30 days. Lane
  `nim-deepseek-v4.1-flash` is absent from the free catalog. These warnings do
  not block the review.

## 7. PR test plan gaps

- Opt-out name matches the StS sibling pattern `MNM_DISABLE_<AREA>_HOOK`
  (`MNM_DISABLE_STDERR_HOOK` and `MNM_DISABLE_NO_SQUASH_HOOK`). No rename.
- New adapter `shared/hooks/makefile-scripts/adapters/pre-commit.sh` honors the
  opt-out. `tests/test-make-scripts.sh` covers both deny and opt-out paths.
- New pre-commit hook `makefile-scripts-only` in `.pre-commit-config.yaml` runs
  the adapter with `--root .`.
- `shared/hooks/makefile-scripts/README.md` documents the hook and the opt-out
  name.
- Local test-plan items are complete. The PR author or reviewer can mark the
  opt-out checkbox after review.

## 8. Commit prose gate

Command:

```bash
git log -1 --format=%B <commit> | python3 shared/references/asd-ste100/scripts/prose_gate.py commit-msg /dev/stdin
```

Result: exit 0 for commits `adfd180e`, `12512805`, `ff7eceb4`, and the
evidence commit.

## 9. Pending controller actions

- Fix the PR issue anchor: the title cites #46 and the body has no `Fixes #46`.
- Push commits `adfd180e`, `12512805`, `ff7eceb4`, and the evidence commit.
- Wait for remote CI to pass on the new head.
- Complete human review and merge. The local agent does not push or merge.
- Optionally mark the PR test-plan opt-out checkbox as complete.
