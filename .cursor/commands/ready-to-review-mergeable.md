---
description: Make the current branch PR-ready — detect the repo default branch, fix CI, push (no merge).
---

The user input can be provided directly by the agent or as a command argument —
you MUST consider it before proceeding with the prompt (if not empty).

User input:

$ARGUMENTS

Goal: Leave the current work branch **ready for human review and mergeable** (CI green, pushed, PR open / updated). Do **not** merge.

Defaults (do not re-ask unless the user overrides in `$ARGUMENTS`):

1. **Default branch (mandatory):** never assume `main`. Resolve the repo default from **both** `gh repo view --json defaultBranchRef` **and** `git symbolic-ref refs/remotes/origin/HEAD`. If either source is missing, or they disagree, **STOP**. Use that default as the PR base unless `$ARGUMENTS` declares a stack.
2. **Diátaxis `status`:** for any changed docs that use YAML front matter in this repo, set `status: review` (not `draft` / `active` / other invalid values). Enum allowed: `draft` | `review` | `accepted` | `deprecated`.
3. **Push:** after local fixes and commit(s), `git push -u origin HEAD` (or push to the existing PR branch).
4. **No merge:** never merge the PR; never mark Linear Done unless the user explicitly asks in this invocation.

Execution steps:

1. Identify repo, current branch, and whether a PR already exists (`gh pr view` / `gh pr list --head`).
2. Resolve the default branch **before any diff, draft PR, or Ready flip**:

```bash
bash toolkits/make-no-mistakes-toolkit/scripts/detect-repo-default-branch.sh
```

   Record both `defaultBranchRef` and `origin/HEAD`. Diff vs `origin/<default>`: list changed files.
3. **Docs (when this is `seacrets.online-docs` or the diff includes Diátaxis markdown):**
   - Ensure front matter `status: review` on changed doc pages that are meant for review.
   - Respect repo exemptions (`AGENTS.md`, `openspec/`, `linear-todo-templates/`, `archive/`, `templates/`, root `README.md` / `MAINTENANCE.md` / `index.md`) — do not invent front matter for exempt paths.
   - Run the repo validators that CI runs (`pre-commit` / `npm run check:front-matter` / markdownlint with `--fix` as configured). Commit autofixes.
4. **Other repos:** run the minimal CI-equivalent checks for the change set (e.g. terraform validate, gitops validate, tests). Fix failures that are in scope.
5. If there are uncommitted fixes, create a conventional commit focused on why (CI / ready-for-review).
6. Push the branch.
7. **Before opening a draft PR:** re-run the default-branch detector. Create the PR with `gh pr create --base <default>` (Summary + Test plan + `Depends on:` / chain links when this PR is stacked or cross-repo). Do **not** pass `--base main` unless the detector printed `main`.
8. **Before leaving the PR Ready to Merge / ready for review:** re-run the detector with `--check-pr <n>`. If the PR base is not the default branch and `$ARGUMENTS` did not declare a stack, retarget with `gh pr edit <n> --base <default>` or **STOP**. Then ensure the PR is **not draft** (`gh pr ready`) and update the body with chain links if missing.
9. Report: PR URL, default branch used, mergeability / failing checks (if any remaining), and next human action. Do not merge.

Chain / stack (when `$ARGUMENTS` or session context lists upstream PRs):

- Put `Depends on: <url>` (and Linear `blockedBy` if applicable) in the PR body.
- Prefer opening the next-wave PR only after the current one is pushed and linked; do not merge the chain.
- A stacked PR may target the upstream PR branch. Still run the default-branch detector and record both sources.

Out of scope unless `$ARGUMENTS` says otherwise: Slack status posts, applying terraform, promoting environments.

Plugin SSOT: `toolkits/make-no-mistakes-toolkit/references/ready-to-review-mergeable/protocol.md`.
