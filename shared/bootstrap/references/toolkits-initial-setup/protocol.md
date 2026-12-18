# /toolkits-initial-setup — protocol SSOT

Bootstrap the **better-toolkits** marketplace and harness wiring before installing product toolkits.
Follow [HITL doctrine](../../../../docs/hitl.md): **no filesystem writes outside the active workspace
without explicit human OK** — including `~/.cursor/hooks.json`, `~/.config/opencode/opencode.jsonc`,
and global plugin installs.

## Scope boundary

| In scope | Out of scope |
|----------|--------------|
| Marketplace registration, bootstrap plugin, stderr hooks, auto-update (per harness, default ON) | `/make-no-mistakes:*` product commands |
| Installing N product toolkit plugins / OpenCode merges (`setup-opencode.md`) | Repo-specific `/hygiene-hooks-setup` |
| OpenCode stderr + optional npm CLIs via `setup-opencode.md` | `/make-no-mistakes:opencode-setup` (removed — use bootstrap) |
| OpenCode: `curl -fsSL https://toolkits.chimeranext.dev/install-<harness>.sh | bash  # <harness> = opencode | claude | cursor` | Per-toolkit `npx @lapc506/* install` (deprecated) |
| Auto-update: `git pull --ff-only` the clone + per-harness wiring re-sync | Third-party `opencode-plugin-auto-update` (migrates `"plugins"`→`"plugin"`, npm-registry only) |
| Quality gate via `/assurance-local-setup` + `/assurance-repo-setup` | Per-repo policy decisions (evidence destination, enforcement level) |
| **Repo-initial-setup (GGT):** provisions the GitFlow+trunk model (default branch `dev`, NSQ, rulesets) and runs `audit-repo-gitflow.sh` | Harness-local-only concerns (never repo-scoped) |

## Local vs repo boundary

| Domain | Covers | Key permissions |
|---------|-----------|-----------------|
| **LOCAL** (dev machine) | harness detection, marketplace/plugin installs, local hooks, auto-update, deps typecheck | no remote privileges |
| **REPO** (remote/protection) | CI gate (`.mega-linter.yml`, workflows), tsconfig base, ruleset `required_status_checks`, `internal-audits`, **GGT repo-initial-setup** (default branch `dev`, NSQ, audit `audit-repo-gitflow.sh`) | repo admin (if enforcing) |

Part L and Part R are independent: a developer can run Part L without remote
permissions. Part R reports `no-enforced`/`GAP` when it cannot activate protection.

---

## Part L — Local (dev machine)

## Adapters

Four harness adapters ship under `adapters/`:

| Harness | Adapter file | Main configuration surfaces |
| --- | --- | --- |
| Claude Code | [`setup-claude.md`](adapters/setup-claude.md) | Claude marketplace plugins plus `hooks/hooks.json` |
| Cursor | [`setup-cursor.md`](adapters/setup-cursor.md) | Cursor marketplace plugins plus `~/.cursor/hooks.json` |
| OpenCode | [`setup-opencode.md`](adapters/setup-opencode.md) | `~/.config/opencode/opencode.json(c)` and discovery plugins |
| Pi | [`setup-pi.md`](adapters/setup-pi.md) | `~/.pi/agent/settings.json`, `~/.pi/agent/mcp.json`, and `~/.agents/skills` |

## Phase 1 — Detect harness

Infer active harness(es) from context:

| Signal | Harness |
|--------|---------|
| Cursor workspace, `.cursor/` present | **cursor** |
| `CLAUDE_PLUGIN_ROOT`, Claude Code session | **claude** |
| User invoked CLI or `opencode.jsonc` context | **opencode** |
| `PI_CODING_AGENT=true`, `PI_CODING_AGENT_DIR`, or `~/.pi/agent/` context | **pi** |

If `$ARGUMENTS` names a harness (`cursor`, `claude`, `opencode`, `pi`), use only that adapter.
Otherwise run all detected adapters.

Load the matching adapter(s) from `adapters/setup-{harness}.md` (e.g. `setup-cursor.md`).
Filename prefix `setup-` avoids collisions with generic harness names when grepping the monorepo
or adding sibling protocol docs (e.g. `agents.md`).

## Phase 2 — Audit

For each harness, collect **read-only** state:

1. **Marketplace** — `claude plugin marketplace list` / `agent plugin marketplace list`
   - Registered? Canonical name `better-toolkits` (not duplicate slugs for same `gitUrl`).
   - `gitRef` present? Plugin count indexed?
2. **Bootstrap plugin** — `better-toolkits-bootstrap` installed?
3. **Product plugins** — name the installed ones among the 10 toolkits.
4. **Stderr hooks** — `beforeShellExecution` (Cursor), PreToolUse Bash (Claude), OpenCode `plugins` array.
5. **Auto-update** — Cursor: `workspaceOpen` hook for `update-better-toolkits-marketplace-cursor.sh`?
   OpenCode: `better-toolkits-auto-update` discovery plugin + mode sidecar present?
6. **Clone state** — a better-toolkits clone resolvable (env / walk-up / OS-aware GitHub roots)?
   On which branch, and is the tree dirty?

Emit an audit table. Do not fix anything yet.

## Phase 3 — Propose

Produce explicit **diffs** and command lists:

- `claude plugin marketplace add chimeranext/better-toolkits` (if missing)
- `claude plugin install better-toolkits-bootstrap@better-toolkits` (if missing)
- `agent plugin install better-toolkits-bootstrap@better-toolkits` (Cursor, if applicable)
- Product toolkit installs the user selected (or recommend defaults: `make-no-mistakes`, etc.)
- Merged `hooks.json` / `opencode.jsonc` snippets (idempotent append, never clobber unrelated hooks)
- **Bilingual gate (BIB)** — install the deterministic issue-redaction gate across harnesses:
  Claude PreToolUse `shared/hooks/bilingual/pre-linear-save-issue-bilingual.sh` (registered in the
  `hooks.json` matcher `mcp__.*linear.*__save_issue`), Cursor `adapters/cursor-before-shell.sh`,
  OpenCode plugin `adapters/opencode-bilingual.ts`, and CLI fallback `tooluse/enforce-bilingual.sh`.
  (MANDATORY: not opt-in. It does not read `.claude/config/hygiene-hooks.json`.)
- **Pandoc export cache** — seed the brand-neutral PDF pack into
  `~/.config/better-toolkits/pandoc-export/` via
  `shared/references/pandoc-export/seed-cache.sh` (HITL OK required for writes
  outside the workspace). Skills that emit client PDFs resolve **vault
  `_templates/export/*.tex` first** (engagement brand), then this cache, then
  shared SSOT (`resolve-template.sh`). When scaffolding a new business-brain
  without an export pack, pass `--vault <path>` so `better.tex` is seeded under
  `_templates/export/` without overwriting an existing brand template.
- **Code-smells detector** — add the `code-smells` pre-commit hook (`shared/scripts/lint/detect_code_smells.py`,
  `pass_filenames: true`) to the consumer repo's `.pre-commit-config.yaml`.
- **Auto-update plugin (default ON)** — install the OpenCode discovery-dir plugin
  `better-toolkits-auto-update` + its mode sidecar. Register the Cursor `workspaceOpen`
  hook. Opt out with `--no-auto-update` or `BETTER_TOOLKITS_AUTO_UPDATE=0`.
- **OpenCode notifier (recommended for opencode harness)** — install + configure
  `@mohak34/opencode-notifier@latest` (event-rich popups: `permission`/`complete`/
  `subagent_complete`/`question`/`error`). Opinionated config template (SSOT) at
  `adapters/opencode-notifier.json`. Copy it to
  `~/.config/opencode/opencode-notifier.json` (see `adapters/setup-opencode.md`):
  - `showSessionTitle: true` (alerts show the session subject, not the project folder).
  - `showIcon: false` (no OpenCode logo).
  - `suppressWhenFocused: false` (**opt-in** — default OFF. The user explicitly opts in
    if they want quiet-while-focused).
  - `focusOnClick: true` (click-to-jump back to the session).
  - HITL label only on `question`/`permission` (they need the human).
  - If herdr is also present, set herdr `[ui.toast] delivery = "terminal"` (or disable its
    system toast) to avoid duplicate alerts for the same event.
- **herdr prefix key (avoid `ctrl+b` collision)** — opencode binds `ctrl+b` to
  `session.background` ("move running work to the background"). herdr uses `ctrl+b`
  as its prefix key by default, which intercepts the keystroke before opencode sees
  it. When both are present, set herdr `[keys] prefix = "ctrl+a"` (in
  `~/.config/herdr/config.toml`) so opencode keeps `ctrl+b` for backgrounding.
- **Branch mode** — default **consumer**: always converge the clone on `main` and
  fast-forward. `--expert-mode` (author) never switches branch and never touches a
  dirty tree. The sidecar persists the mode so background runs honor it.
- **Assurance local** — `/assurance-local-setup` (local git hooks + typecheck deps).

Show full proposed file contents or unified diff. Link [stderr README](../../../../hooks/stderr/README.md).

## Phase 4 — Ask (HITL)

Stop. Present numbered options:

1. Apply all proposed changes
2. Apply stderr hooks only
3. Apply marketplace + bootstrap only
4. Auto-update plugin: install (default) / skip (`--no-auto-update`)
5. Branch mode: consumer `main` (default) / `--expert-mode` (author — never switch branch, leave a dirty tree alone)
6. Cancel — no writes

Wait for an **explicit** reply. Silence is not approval.

## Phase 5 — Install (local)

Only after OK:

1. Run marketplace / plugin install commands.
2. Agent-agnostic skill install (skills CLI). Plugin install does not publish the skill set to other agents. `--all` installs every skill for every agent. `--agent '*'` with `--skill` installs the names from that toolkit's `package.json` `"skills"` field:

```bash
npx skills add chimeranext/better-toolkits --all -g
npx skills add chimeranext/better-toolkits --skill merge-advisor --agent '*' -g -y
```

`setup --skills --toolkit <name>` plans the same `npx skills add` from the package.json filter.
3. Merge hooks idempotently (see adapter for paths).
3a. **Bilingual gate** — copy `shared/hooks/bilingual/` into each harness. Register the
    pre-hook in Claude's `hooks.json` (matcher `mcp__.*linear.*__save_issue`). Register the adapter
    `cursor-before-shell.sh` under `.cursor/hooks/`. Register the plugin `opencode-bilingual.ts` in the
    OpenCode plugins folder. Register `enforce-bilingual.sh` as a tooluse guard (via
    `shared/bootstrap/scripts/install-tooluse-guards.sh`).
3b. **Code-smells** — add the `code-smells` pre-commit hook (`detect_code_smells.py`,
    `pass_filenames: true`) to the consumer repo's `.pre-commit-config.yaml`.
3c. **Git workflow hooks (githooks)** — run the installer from this clone:
    `bash shared/bootstrap/scripts/install-git-workflow-hooks.sh <consumer-repo>` (vendors
    `shared/hooks/git/githooks/` into the consumer's tracked `.githooks/`,
    guard + pre-commit/pre-push + reminders + sandbox tests), then activate
    per clone with `--activate` or by instructing the user to run
    `git config core.hooksPath .githooks`. If the consumer already has
    framework hooks installed in `.git/hooks`, the installer refuses
    (exit 3): report the conflict and integrate the guard as local
    pre-commit/pre-push entries (HITL) instead of shadowing them.
3d. **BGI symlink gate** — vendor it into the consumer repo first:
    `bash shared/bootstrap/scripts/install-bgi-gate.sh <consumer-repo>`
    (copies the gate plus its catalog SSOT; refuses to overwrite differing
    files without `--force`). Then, for each linked consumer worktree, run
    the vendored gate against that worktree path:
    `bash <consumer-repo>/shared/bootstrap/scripts/worktree-symlink-build-artifacts.sh <consumer-worktree>`.
    It links only dependency directories (`node_modules`, venvs). Ensure the
    consumer `.gitignore` covers those patterns from the vendored catalog.
    Never symlink compiled outputs.
3e. **Sweep engine** — vendor the executable engine into the consumer repo:
    `bash shared/bootstrap/scripts/install-sweep.sh <consumer-repo>`
    (copies `sweep-unstaged` and `opsx-sync-apply` sh/ps1 into its
    `scripts/ci/`). The slash-command protocol stays in better-toolkits and
    arrives via the skill install; the vendored engine is what the command
    executes inside the project.
4. For OpenCode, run or guide `curl -fsSL https://toolkits.chimeranext.dev/install-<harness>.sh | bash  # <harness> = opencode | claude | cursor` (same protocol. Use `--yes` only when user pre-approved).
5. Never use `2>/dev/null` or bare `2>&1` without a log file — stderr hooks doctrine applies to the agent too.
6. **Assurance local** — invoke `/assurance-local-setup` (`scripts/assurance-local-setup/ensure-local-hooks.sh` + `prepare-typecheck-deps.sh`).

## Phase 6 — Verify (local)

1. `claude plugin marketplace list` / `agent plugin marketplace list` — `better-toolkits`, N plugins indexed.
2. Bootstrap + requested product plugins appear in `plugin list`.
3. **Stderr probe** — attempt a forbidden pattern in a dry explanation or run toolkit's stderr test if present:
   `shared/hooks/stderr/tests/test-detect.sh`
4. `node <clone>/shared/bootstrap/cli/bin/better-toolkits.js doctor` when CLI is available.
5. **Auto-update** — `opencode plugin list` shows `local.better-toolkits-auto-update`. The sidecar
   records the chosen branch mode. `better-toolkits self-update --dry-run` reports the planned pull.
6. **Assurance local** — `cd shared/hooks && npm run typecheck` passes. Git hooks active.

7. **Bilingual probe** — run `python3 shared/hooks/bilingual/detect.py --body "x"` → exit 2. Verify each harness registers the matcher/plugin (Claude hooks.json, Cursor, OpenCode).
8. **Code-smells probe** — `python3 shared/scripts/lint/detect_code_smells.py` on changed files → exit 0 with no HARD.
9. **Githooks probe** — `bash .githooks/tests/test-guard-merged-branch.sh` → 5 ok
   (run in the consumer repo after step 3c; before vendoring, run the SSOT copy
   under `shared/hooks/git/githooks/tests/` and report the vendoring as GAP).
10. **Sweep probe** — run the vendored sweep engine
    (`bash <consumer-repo>/toolkits/make-no-mistakes-toolkit/scripts/sweep-unstaged.sh`); the main worktree
    on `dev` must not be flagged for missing PR coverage (long-lived bases
    `main`/`dev` are exempt; uncommitted/unpushed/drift still count).
11. **Profile probe** — the installed better profile contains the canonical rules:
    main working tree on `dev`, post-merge deletion on both sides, and merge
    commits for PR merges (grep the synced `better.md` per harness).

Report pass/fail per harness. If verify fails, propose rollback diffs (HITL again).

---

## Part R — Repo (remote/protection)

## Phase 7 — Assurance repo gate

Invoke `/assurance-repo-setup` (toolkit assurance). It:

- generates `.mega-linter.yml`, `.github/workflows/megalinter.yml`, `.github/workflows/bypass-audit.yml`,
  and `shared/hooks/tsconfig.json` (if TS) from `scripts/assurance-repo-setup/templates/`.
- ensures the ruleset `required_status_checks` via `scripts/assurance-repo-setup/ensure-rule-set.sh`
  (idempotent, only with permissions).
- verifies `internal-audits` via `ensure-audit-repo.sh` (emits GAP if missing).

**Does not block bootstrap:** if ruleset activation is not allowed or the evidence
repo does not exist, report `no-enforced` / `GAP` and continue.

## Phase 7b — Repo-initial-setup (GGT)

Split from harness-initial-setup: this step provisions the **GGT** model on the repo and runs the audit.

1. **Provision GGT invariants** (idempotent, only with permissions):
   - default branch = `dev`. `main` exists as the protected trunk (invariant 1).
   - `allow_squash_merge: false`, `allow_merge_commit: true`, `allow_rebase_merge: true` (NSQ).
   - Ruleset `main-founders-only` on `refs/heads/main`: `allowed_merge_methods=["merge"]`,
     without `required_linear_history` (MPH).
   - **Provision script (primary, idempotent):**
     `bash shared/bootstrap/scripts/provision-dev-branch.sh --repo <owner>/<repo> --dir <target-clone>`
     — creates `dev` if missing, sets the default branch, creates the `dev`
     ruleset if missing, then audits. `--dir` selects the target clone used
     for the push step, so it can run from this clone against any repo.
     Manual fallback for each step:
   - **Create `dev` if missing** (idempotent): if
     `gh api repos/<owner>/<repo>/branches/dev` returns 404, run
     `git fetch origin main && git push origin origin/main:refs/heads/dev`.
   - **Set the default branch** (idempotent):
     `gh api -X PATCH repos/<owner>/<repo> -f default_branch=dev`.
   - **Ruleset `dev` if missing** (idempotent): list rulesets and select by
     name `dev`; if absent, clone the `main-founders-only` ruleset structure
     (same pull-request protections: 1 approval, code-owner review, last-push
     approval, thread resolution; deletion and non-fast-forward blocked),
     retarget `conditions.ref_name.include` to `refs/heads/dev`, drop any
     `allowed_merge_methods` restriction, and POST it. Verify by listing
     rulesets again.
2. **Audit**: `shared/bootstrap/scripts/audit-repo-gitflow.sh --repo <owner/repo> [--require-dev]`
   - Report PASS/FAIL per invariant. If FAIL → `GAP` (do not fake compliance).
3. **Provision CODEOWNERS** (idempotent, only with permissions):
   - If `.github/CODEOWNERS` is missing or references only individual logins,
     write `* @<org>/founders` (create the team if it does not exist).
   - Verify the team exists (fail-closed). Report `GAP` if it cannot be created.
   - This guarantees the `main-founders-only` ruleset has a concrete team to
     auto-assign as reviewer (MPH points 7-8).
4. **Project docs alignment**: run
   `bash shared/bootstrap/scripts/check-branch-names.sh <consumer-repo>` to list standalone
   `develop`/`staging` branch references in `AGENTS.md`, `README.md`, and
   docs (archives excluded). Update those branch contexts to `dev`/`stage`,
   show the diff for HITL, then re-run the checker until clean. Never
   rewrite historical records.
5. **Output**: PASS/FAIL table per invariant. `GGT audit: ALL PASS` or `GGT audit: FAILURES` with the failed invariant. If no repo permissions → document `no-enforced` (does not block bootstrap).

## Engineering standards (SSOT)

This setup installs/refers the indexed **engineering standards** at
`shared/references/engineering-standards/` (consumed by the agent profile). The
agent profile (`agents/better.md`) references them. The hooks enforce the key ones:

**SSOT:** [`shared/references/engineering-standards/index.md`](../../../../shared/references/engineering-standards/index.md).
This setup does NOT duplicate standards — it references them by monorepo-relative path. Phase 5 details the hooks
it installs (stderr, bilingual, GGT, MPH, …). Their mapping to each
standard lives in `index.md`.

The setup also installs the scripts/hooks that enforce StS (stderr adapter), the
OpenSpec pipeline discipline, and the GGT audit. `sync-better-profile.sh` syncs
the Better profile to each harness (OpenCode / Claude / Cursor / Pi) from
`shared/bootstrap/agents/better.md` (multi-harness schema conversion).

## Mandatory discipline — OpenSpec pipeline (no shortcuts)

This bootstrap installs the agent profile (`agents/better.md`) and the hooks that
enforce the **OpenSpec pipeline**. Any change to a repo (code, docs, policy, config)
MUST go through `/opsx:propose` → worktree isolation → `/opsx:apply` → `/dogfood` →
`/ready-to-review-mergeable` → approved PR. Implementing directly on a working branch
is forbidden — including by this setup's own tooling.

## Arguments

```text
/toolkits-initial-setup [cursor|claude|opencode|pi] [--expert-mode] [--no-auto-update] [--no-ruleset] [--skip-ggt] [toolkit names…]
```

- `--expert-mode` — author flow: never switch the clone's branch, never touch a dirty tree.
- `--no-auto-update` — do not install the auto-update plugin (or `BETTER_TOOLKITS_AUTO_UPDATE=0`).
- `--no-ruleset` — pass through to `/assurance-repo-setup`: generate files but do not touch ruleset.
- `--skip-ggt` — skip Phase 7b repo-initial-setup (GGT provisioning + audit). Report `skipped`.

## Thin Makefile wrapper (ergonomic alias)

The root `Makefile` exposes targets per protocol phase — `local-detect`,
`local-audit`, `local-propose`, `local-install`, `local-verify` (Part L) and
`repo-audit`, `repo-setup` (Part R). These act as thin aliases over the CLI
(`better-toolkits.js setup --phases …`) and the scripts of `assurance-repo-setup`.
`make setup` chains **only Part L** with a **UI prompt between phases**
(`shared/bootstrap/scripts/make-prompt.sh`). The `repo-*` targets are explicit,
separate, and gate-controlled by HITL. They never form part of `setup`. This guarantees
the local vs remote split. Windows twin: `Makefile.windows` (PowerShell recipes, prompt
with `Read-Host`). The `repo-*` targets require Git Bash. It does not replace the phases.
Harness detection and HITL remain runtime.

---

## Per-harness toolkit selector (deterministic)

`--plugins <lista>` is an explicit knob, but its effect depends on the harness
(verified against the official docs):

| Harness | Selector? | Deterministic mechanism |
| --- | --- | --- |
| **OpenCode** | No — installs ALL toolkits | The harness exposes no selector. If `--plugins` differs from `all` → **explicit failure (fail-closed)**, not silence. |
| **Cursor** | Yes | Marketplace `.cursor-plugin/marketplace.json`. Install only the chosen `plugins[]`. Install the plugin dir / `agent plugin install <name>`. |
| **Claude Code** | Yes | `claude plugin install <toolkit>@better-toolkits --scope user\|project\|local` per chosen toolkit (nominal installation, do not guess). |
| **Pi** | No — shared skills only | Pi has no better-toolkits marketplace plugin. Install shared skills through `npx skills add … --agent '*'`; if `--plugins` differs from `all` → **explicit failure (fail-closed)**, not silence. |

Deterministic rule: same inputs (`--harness` + `--plugins`) ⇒ same installed set. If `--plugins` asks for something the harness cannot honor → error, never silent ignore.

---

## Related

- [multi-harness-ssot.md](../../../../docs/multi-harness-ssot.md)
- `/assurance-local-setup` and `/assurance-repo-setup` (`toolkits/assurance-toolkit/commands/`)
- OpenSpec: `openspec/changes/2026-09-16-shared-bootstrap-toolkits-initial-setup/`
