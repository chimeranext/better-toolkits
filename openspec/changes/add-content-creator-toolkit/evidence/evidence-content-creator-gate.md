# Evidence — content-creator-gate (PR #233 gate)

- Worktree: `.agents/worktrees/content-creator`
- Branch: `feat/content-creator-toolkit` (base `dev`)
- PR: #233 (base `dev`)
- Issue anchor: #256 (`Fixes #256`)
- Model: `numes/deepseek/deepseek-v4.1-flash:free`
- Date: 2026-12-17
- Push: none (controller owns push, remote CI, and merge)
- Contract: `subordinate-content-creator-gate.md` (gitignored, deleted before the last commit)
- Scope: `openspec/changes/add-content-creator-toolkit/**`, `toolkits/content-creator-toolkit/**`, and root `.claude-plugin/marketplace.json` (already registered in `48ba754b`)

## Phase 1 — Stack scope

Command:

```bash
bash toolkits/make-no-mistakes-toolkit/scripts/check-pr-stack-scope.sh \
  --repo chimeranext/better-toolkits --pr 233 --base dev
```

Exit code: 0.

Output:

```text
WARN: PR head 'feat/content-creator-toolkit' is contained in PR #248 (feat/cadop-remaining-skills, https://github.com/chimeranext/better-toolkits/pull/248).
  Check: make this PR the bottom, or retarget #248 to base feat/content-creator-toolkit (declared stack), or close the duplicate.
OK: declared stack (PR #246 stacks on this branch: https://github.com/chimeranext/better-toolkits/pull/246)
stack-scope check: PASS (no accidental superset/undeclared stack)
```

Result: PASS with a non-failing WARN for PR #248. Controller owns the stack decision.

## Phase 2 — Testing

| Command | Exit | Result |
|---|---|---|
| `openspec validate add-content-creator-toolkit` | 0 | `Change 'add-content-creator-toolkit' is valid` |
| `python3 .github/scripts/check-sss-shims.py` | 0 | `sss-shims: 567 skills, 0 new violation(s), 0 baselined, 0 stale baseline entr(ies) fixable` and `sss-shims: OK (shrink-only baseline holds)` |
| `python3 .github/scripts/check-skills-catalog.py` | 0 | `skills catalog OK (26 units)` |
| `python3 toolkits/make-no-mistakes-toolkit/scripts/validate-skills.py toolkits/content-creator-toolkit/skills` | 0 | `OK: 5 skills validated` |

Result: PASS.

## Phase 3 — Security

Changed file set:

```bash
git diff --name-only origin/dev...HEAD
```

Command:

```bash
python3 shared/scripts/lint/detect_code_smells.py $(git diff --name-only origin/dev...HEAD)
```

Exit code: 0. Output: `code-smells summary: 0 finding(s), 0 HARD`.

Secret scan on the branch diff:

```bash
git diff origin/dev...HEAD > /tmp/opencode/pr.diff
grep -nEi '(aws_secret|AKIA[0-9A-Z]{16}|ghp_[A-Za-z0-9]{20,}|sk-[A-Za-z0-9]{20,}|BEGIN (RSA|EC|OPENSSH) PRIVATE KEY|password\s*=|api[_-]?key\s*=\s*["'"'"'][A-Za-z0-9])' /tmp/opencode/pr.diff
```

Exit code: 1 (no matches, no secret pattern in the diff).

Also run:

```bash
git diff --check origin/dev...HEAD
```

Exit code: 0 (no whitespace errors).

Notes:

- `trufflehog` exists at `/home/kvttvrsis/.local/bin/trufflehog`.
- `trufflehog --version` exits 1 with `ModuleNotFoundError: No module named 'truffleHog'`.
- No trufflehog scan ran. The grep fallback above is the executed secret check.

Result: PASS for the executed checks. `trufflehog` is broken on this host.

## Phase 4 — Governance

### Prose gate on new Markdown files

Command pattern:

```bash
python3 shared/references/asd-ste100/scripts/prose_gate.py markdown <file>
```

| File | Exit | Findings |
|---|---|---|
| `openspec/changes/add-content-creator-toolkit/design.md` | 2 | 25 hard |
| `openspec/changes/add-content-creator-toolkit/evidence/evidence-content-creator.md` | 2 | 20 hard |
| `openspec/changes/add-content-creator-toolkit/proposal.md` | 2 | 2 hard |
| `openspec/changes/add-content-creator-toolkit/specs/content-creator-toolkit/spec.md` | 2 | 4 hard |
| `openspec/changes/add-content-creator-toolkit/tasks.md` | 2 | 6 hard |
| `toolkits/content-creator-toolkit/README.md` | 2 | 5 hard |
| `toolkits/content-creator-toolkit/references/animation-render-reels/protocol.md` | 2 | 17 hard |
| `toolkits/content-creator-toolkit/references/clipmint-generate-shorts/protocol.md` | 2 | 17 hard |
| `toolkits/content-creator-toolkit/references/creative-direct-ideation/protocol.md` | 2 | 24 hard |
| `toolkits/content-creator-toolkit/references/filmcraft-edit-video/protocol.md` | 2 | 16 hard |
| `toolkits/content-creator-toolkit/references/photocraft-edit-photo/protocol.md` | 2 | 16 hard |
| `toolkits/content-creator-toolkit/skills/animation-render-reels/SKILL.md` | 2 | 2 hard |
| `toolkits/content-creator-toolkit/skills/clipmint-generate-shorts/SKILL.md` | 2 | 1 hard |
| `toolkits/content-creator-toolkit/skills/creative-direct-ideation/SKILL.md` | 2 | 2 hard |
| `toolkits/content-creator-toolkit/skills/filmcraft-edit-video/SKILL.md` | 2 | 2 hard |
| `toolkits/content-creator-toolkit/skills/photocraft-edit-photo/SKILL.md` | 2 | 2 hard |
| `openspec/changes/add-content-creator-toolkit/evidence/evidence-content-creator-gate.md` | 0 | 0 hard |

All findings are STE style issues (semicolons and long sentences). The Markdown gate is not a CI gate for these paths. CI applies Markdown prose checks only to baselined engineering-standards scope. The commit-message prose gate is the contracted CvC gate and passes at exit 0.

### Version bump

Current versions:

- `toolkits/content-creator-toolkit/.claude-plugin/plugin.json`: `0.1.0`.
- `toolkits/content-creator-toolkit/package.json`: `0.1.0`.
- Root `.claude-plugin/marketplace.json` entry: `0.1.0`.

Commands:

```bash
python3 .github/scripts/marketplace_versioning.py sync
python3 .github/scripts/marketplace_versioning.py check --range 08b0f525..HEAD
python3 .github/scripts/marketplace_versioning.py check --range origin/dev..HEAD
```

Results:

- `sync`: exit 0 (marketplace and plugin versions match).
- `check --range 08b0f525..HEAD`: exit 0. The plugin is new in this branch. Rule: an added plugin uses its initial version without a further bump.
- `check --range origin/dev..HEAD`: exit 1. Local `origin/dev` advanced to `5d0796f0` and this branch is not rebased. The four reported plugins (`better-toolkits-bootstrap`, `assurance`, `logistics-toolkit`, `schematics-pcb-design-toolkit`) are reverse-diff artifacts from behind base. This branch does not touch them.

Result: PASS for claimed scope. No version bump needed. Controller must rebase before push and re-run the check.

## Phase 5 — Liveness by skill

Command:

```bash
for b in filmcraft-cli photocraft-cli clipmint hyperframes ffmpeg ffprobe; do
  p=$(command -v "$b")
  echo "$b: ${p:-MISSING}"
done
```

Output:

```text
filmcraft-cli: MISSING
photocraft-cli: MISSING
clipmint: MISSING
hyperframes: MISSING
ffmpeg: /usr/bin/ffmpeg
ffprobe: /usr/bin/ffprobe
```

Tool versions:

- `ffmpeg version 8.0.1-3ubuntu2`
- `ffprobe version 8.0.1-3ubuntu2`

No binary from the skill set exists on PATH. No `--help`, `commands`, or smoke cycle was executed. No execution is claimed (No-Workarounds).

Upstream install commands (verified live on 2026-12-17):

| Skill | Binary | Status | Exact install command |
|---|---|---|---|
| `clipmint-generate-shorts` | `clipmint` | MISSING, app smoke pending | `curl -fL -o ClipMint-linux-x86_64 https://github.com/kleZ799/clipmint/releases/latest/download/ClipMint-linux-x86_64 && chmod +x ClipMint-linux-x86_64` |
| `animation-render-reels` | `hyperframes` | MISSING, render smoke pending | `git clone https://github.com/artemnovitckii/claude-animation-skills.git ~/claude-animation-skills && cd ~/claude-animation-skills && ./install.sh` |
| `filmcraft-edit-video` | `filmcraft-cli` | MISSING, smoke pending | `brew install filmcraft-cli` (or from a checkout: `git clone https://github.com/storytold/filmcraft && cd filmcraft && cargo install --path apps/filmcraft-cli --locked`) |
| `photocraft-edit-photo` | `photocraft-cli` | MISSING, smoke pending | `curl -fL -o photocraft.AppImage https://github.com/storytold/photocraft/releases/latest/download/photocraft-0.24.6-linux-x86_64.AppImage && chmod +x photocraft.AppImage && ./photocraft.AppImage --cli --help` |

Additional liveness notes:

- `creative-direct-ideation` is a text protocol with no external binary. Its liveness item is a text cycle. That cycle is not executed in this gate.
- `~/.agents/skills/` contains `hyperframes` and `hyperframes-*` skill directories. Still, no `hyperframes` executable exists on PATH. Protocol Route B needs that executable.
- Upstream release check: `clipmint` v1.39.0 (asset `ClipMint-linux-x86_64`), `filmcraft` v0.21.1, `photocraft` v0.24.6. `photocraft` update check: `gh release view --repo storytold/photocraft` lists `photocraft-0.24.6-linux-x86_64.AppImage` and `photocraft-cli-0.24.6-macos-universal.zip`. Linux uses the AppImage `--cli` form.
- Upstream README fetch on 2026-12-17 verified the install commands and asset names above.

Result: DOCUMENTED per skill. All four binary smokes stay pending. No fake execution.

## Phase 6 — Local review (§3 substitute)

Command:

```bash
source ~/.agents/secrets.env && bun run shared/heimdall/src/cli/review.ts diff --base origin/dev
```

Exit code: 0.

Verdict: APPROVE. Confidence: 5/5. Inline comments: 0. Iterations: 1. Tokens total: 26170. Dry-run only (no GitHub post).

Findings from the review output:

- No findings. The reviewer reported valid JSON manifests, honest pending smoke declarations, no vendored upstream code, and valid SSS/catalog/OpenSpec gates.
- Warnings: NIM catalog anchor (2026-10-28) is older than 30 days. Lanes `nim-deepseek-v4.1-flash` and related NIM adversarial lanes are not in the free catalog.

## Phase 7 — PR #233 test plan closure

Commands:

```bash
gh pr view 233 --json body -q .body
gh pr view 233 --comments
```

Result: the PR body has no `- [ ]` checkboxes. Comments have no checkboxes either.

PR body verification bullets checked locally:

| Bullet | Local result |
|---|---|
| OpenSpec validation passes | Verified: exit 0 |
| Skill validation passes for five skills | Verified: `OK: 5 skills validated` |
| Skills catalog check passes | Verified: `skills catalog OK (26 units)` |
| Marketplace version sync passes | Verified: `sync` exit 0 and merge-base version check exit 0 |
| Commit prose gate passes | Prior commits have gate evidence. The new evidence commit message is checked with `prose_gate.py commit-msg` before commit. |
| `Fixes #256` | Body line already present |

Result: PASS. All local code/test items are closed. No checkbox update exists to post.

## Pending from controller

- Rebase or merge `origin/dev` (`5d0796f0`) into `feat/content-creator-toolkit`. Re-run `marketplace_versioning.py check --range origin/dev..HEAD` after the rebase.
- Resolve the stack-scope WARN: PR #248 contains this PR head. Either retarget #248 to base `feat/content-creator-toolkit`, keep this PR as the declared stack bottom, or close the duplicate. PR #246 already declares a stack on this branch.
- Push the branch. The contract forbids push from the implementer.
- Run remote CI checks on the PR (including marketplace version workflow, skills catalog, SSS shims, skillspector, and MegaLinter). Fix any remote-only failure.
- Run §3b remote review and §3c remote gate for `/ready-to-review-mergeable`. Remote review bots and merge stay controller-owned.
- Update the PR body only if the controller wants test checkboxes. The implementer left the controller-owned PR body unchanged.
- Receive human merge approval and merge. The implementer never merges.
- Optional per-host smoke runs for the four missing binaries (`clipmint`, `hyperframes`, `filmcraft-cli`, `photocraft-cli`) and one text cycle for `creative-direct-ideation`. Each protocol already records pending smoke. The gate cannot claim host execution here.
- Decide whether to fix the local `trufflehog` install (`No module named 'truffleHog'`) if the controller wants a tool-based secret scan beyond the grep check.
