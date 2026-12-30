# Evidence — software-frameworks-gate (PR #229 → /ready-to-review-mergeable)

Worktree: `.agents/worktrees/software-frameworks`.
Branch: `feat/software-frameworks-toolkit` (PR #229, base `dev`).
Issue: #252 (`Fixes #252`).
No push.

## Phase 1 — Rebase on dev

Command: `git fetch origin` then `git rebase origin/dev`.

Result: exit 0.
The branch rebased onto `origin/dev` at `5d0796f0`.
New local commits after rebase: `8d29cbd6`, `0ed03569`, `791d767e`, `a838c298`.
The follow-up prose commit is `c5dbd2dd`.

The rebase replayed commits cleanly.
During replay, the local `better-profile-sync-check` hook reported agent
profile drift.
The hook passed on the later prose commit.
No repository file was changed for that hook.

Infra records `[INF]` now exist in `dev` via PR #239.
The cited files exist at
`shared/references/conventions/platform/infrastructure/`:
`ci-pipeline-baseline.md`, `environments-promotion.md`,
`iac-terraform-baseline.md`, `container-image-baseline.md`,
`secrets-runtime-baseline.md`, `observability-baseline.md`, `README.md`.
All protocol citations resolve in the rebased tree.

Marketplace sync after rebase:
`python3 .github/scripts/marketplace_versioning.py sync` → exit 0.
`python3 .github/scripts/marketplace_versioning.py check --range origin/dev..HEAD`
→ exit 0.
No bump is needed. The plugin is new in this range and starts at 0.1.0.

## Phase 2 — Stack scope

Command:
`bash toolkits/make-no-mistakes-toolkit/scripts/check-pr-stack-scope.sh --repo chimeranext/better-toolkits --pr 229 --base dev`

Result: exit 0.
Output: `stack-scope check: PASS (no accidental superset/undeclared stack)`.

## Phase 3 — Testing

| Command | Result |
|---|---|
| `openspec validate add-software-frameworks-toolkit` | exit 0. `Change 'add-software-frameworks-toolkit' is valid` |
| `python3 .github/scripts/check-sss-shims.py` | exit 0. `568 skills, 0 new violation(s)`. Shrink-only baseline holds |
| `python3 .github/scripts/check-skills-catalog.py` | exit 0. `skills catalog OK (26 units)` |
| `python3 toolkits/make-no-mistakes-toolkit/scripts/validate-skills.py toolkits/software-frameworks-toolkit/skills` | exit 0. `OK: 6 skills validated` |

## Phase 4 — Security

Command:
`python3 shared/scripts/lint/detect_code_smells.py <changed files>`

Result: exit 0.
Output: `code-smells summary: 0 finding(s), 0 HARD`.

Secret scan of `git diff origin/dev...HEAD` with patterns for GitHub
tokens, OpenAI keys, AWS keys, NVIDIA keys, private keys, and
secret/password assignments.
Result: `secret_scan_hits= 0`.

## Phase 5 — Governance

New Markdown files: 18 files under the claimed paths.
Command per file:
`python3 shared/references/asd-ste100/scripts/prose_gate.py markdown <file>`

Result: exit 0 for all 18 new Markdown files.
This evidence file also passes the same gate after creation.
The prose commit message passed
`python3 shared/references/asd-ste100/scripts/prose_gate.py commit-msg <msgfile>`
with exit 0.

The prose pass rewrote semicolons and long sentences.
It also corrected stale text about the `[INF]` records and the marketplace
entry.
The `[INF]` records now exist in `dev`.
The marketplace entry is part of this branch.

Marketplace bump decision: not needed (new plugin at initial 0.1.0).

## Phase 6 — Liveness

| Command | Result |
|---|---|
| `node --version` | `v26.8.2` |
| `tsc --version` | `Version 5.9.3` |
| `dotnet --info` | exit 255. Snap stub has no SDK. It tries to download the SDK and asks for `sudo` without a terminal |
| `tsc --noEmit -p /tmp/opencode/sf-node-smoke/tsconfig.json` | exit 0 |
| `tsc -p /tmp/opencode/sf-node-smoke/tsconfig.json` | exit 0 |
| `node /tmp/opencode/sf-node-smoke/dist/main.js` | exit 0. Output `{"status":"ok","service":"sf-smoke"}` |

The ephemeral smoke is outside the repo.
It covers strict compilation and a pure health function only.
It is not a scaffolded HTTP API, not lockfile proof, not dogfood, and not a
deployment.
No framework flags were invented.

Per-skill smoke status stays **pending** for all six skills:
`node-build-api`, `node-deploy-serverless`, `reactnative-build-app`,
`dotnet-build-api`, `dotnet-build-frontend`, `webflow-build-site`.
Reasons: no live account, device, workspace, or .NET SDK in this
environment.

## Phase 7 — Local review (§3 substitute)

Command (after sourcing `~/.agents/secrets.env`):
`bun run shared/heimdall/src/cli/review.ts diff --base origin/dev`

Result: exit 0.
Dry-run review (not posted):
- Veredicto: **APPROVE**
- Confianza: **5/5** (`5.00/5.00`)
- Comentarios inline: **0**
- Iteraciones: 1
- Tokens total: 31838

Client warnings noted: the NIM catalog anchor is older than 30 days.
The lane `nim-deepseek-v4.1-flash` is absent from the free catalog.
The review still completed with verdict APPROVE.

## Phase 8 — Test plan closeout

Command: `gh pr view 229 --json title,state,mergeable,reviewDecision,comments,reviews,statusCheckRollup,body`

Result: PR #229 is OPEN and `mergeable: MERGEABLE`.
Status checks: 5 SUCCESS (`sync-and-check`, `megalinter`,
`check-skills-catalog`, `scan-security`, `scan-static`).
Comments: 0. Reviews: 0.

Closed locally in this pass:
- Prose gate compliance for all new Markdown files.
- Stale text about `[INF]` records and marketplace registration.
- Current gate evidence file.
- Local review verdict with APPROVE 5/5.

### Pendiente del controlador

- Push the rebased branch and new commits. The contract forbids push here.
- Re-run remote CI and remote bot review on the new head.
- Check the PR body still matches the branch. Add the prose gate result
  and local review evidence if needed.
- Own the merge block noted in the PR body: merge waits for live stack
  smoke evidence (decision 2026-12-15).
  Live smoke needs real accounts, devices, a Webflow workspace, or a .NET
  SDK that this environment lacks.
- Remove the worktree after merge (HITL).
