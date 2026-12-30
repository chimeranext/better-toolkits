# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

> **Note on git tags.** Tags for the versions below do not yet exist on the remote
> (the project shipped without `v*` tags). The reference links at the bottom of
> this file are written as if the tags will be created post-merge by the
> maintainer. Until then, expect link rot on `compare/...` and `releases/tag/...` URLs.

> **Note on reconstruction.** Versions 1.1.0 through 1.12.0 below were reconstructed
> from `git log` and merged-PR history (see PR opening this CHANGELOG for the
> exact map). Some PRs landed without bumping the package version — those are
> documented under the version line they shipped on. Version 1.13.0 was
> intentionally skipped (no commit ever carried that number).

## [Unreleased]

### Changed
- **subagents-opencode workers are headless runs, not TUIs:** the protocol now
  prescribes `opencode run --standalone --auto --model <provider/model>
  "<subordinate>"` (both flags belong to `run`, explicitly NOT the TUI — the
  TUI rejects `--model`, verified on opencode v2.6.7). Launch, follow-ups
  (`--session`), tracking by process exit, and retire (ledger + session
  delete, no tab) rewritten accordingly; herdr TUI workers retired for
  opencode slices.

### Added
- **BIB AC ids:** Acceptance Criteria use `- AC-01 [ ]` (bullet, two-digit id, checkbox) for Linear readability. `detect.py` enforces unique ids. Generic QA handoff: `shared/references/engineering-standards/qa-handoff.md` with optional `qaHandoff` config.
- **Pandoc export (neutral):** `shared/references/pandoc-export/better.tex` + `block-id.lua` + `resolve-template.sh` / `seed-cache.sh` — vault brand `_templates/export/*.tex` first; `better.tex` + `~/.config/better-toolkits/pandoc-export/` as fallback/seed.
- **BDD lint:** `shared/references/bdd/scripts/bdd-lint.py` for Given/When/Then (Dado/Cuando/Entonces).
- **29148 output path:** default `projects/<slug>/requirements/`; fallback under `Documentos/*`; documents only (no tracker issues).
- **EARS (shared):** `shared/references/ears/` — `ears-lint.py` + patterns for
  requirement statements and behavioral issue AC (`shall` / `debe`). Pipeline
  order: **EARS →** ASD-STE100 (EN) / ESP-TS (ES). Wired into IEEE 29148
  protocol, BIB doctrine, `bilingual/detect.py` (AC candidates), 
  `spike-recommend` / `spec-recommend` before Linear/`gh issue` write-back.
  Practice note: https://kiro.dev/docs/specs/best-practices/

### Changed
- **`/ready-to-review-mergeable` default branch gate:** before opening a draft PR and before leaving the PR Ready, the command reads both `defaultBranchRef` and `origin/HEAD`. It never assumes `main`. A missing source or a mismatch stops the command.
- **`/secret-input` Linux display backends:** `secret-store.sh` detects Wayland vs X11. Zenity tries the default GTK renderer first (X11 and healthy Wayland). If GTK4 fails with Gdk Error 71 / dmabuf / EGL, it retries `GSK_RENDERER=cairo`. The command reports the real zenity error instead of treating the crash as a cancel.
- **CvC + PRDS:** English commit/PR prose passes ASD-STE100 via
  `shared/references/asd-ste100/scripts/prose_gate.py` (pre-commit
  `asd-ste100-commit-prose`; PRDS `detect.py` after section checks).
- **`/explain` §4.5 + `/merge-advisor`:** prose language follows the **prompt**
  first (then config `language`, then English). Config example default is `en`
  (no longer hard-defaults interactive output to `es`). Language-routed gate —
  English → `asd-ste100-lint.py`; Spanish → `esp-ts-lint.py`. Dogfood +
  verify-evidence share the same routing.
- **`/verify-evidence` skill frontmatter:** verdict labels align with protocol SSOT — `PASS` / `FAIL` / `NOT VERIFIABLE` (stale `PASSA` / `FALLA` / `NO-VERIFICABLE` remained in `SKILL.md` description after the protocol fix).
- **Local PR review:** bootstrap `/local-pr-review` + skill symlink; Gemini only via
  Heimdall `--provider gemini` / `gemini-direct` (protocol SSOT). Removed
  `/make-no-mistakes:gemini-code-review` command and `gemini-code-review.sh`.
- README: point observability/pentest entries at `/assurance:*` (no MNM command shims).
- Repo lint: `check_no_stale_deprecated_shims` + hook guard for stale agent shims.

### Added
- **`/sweep-unstaged` skill twin** (`skills/sweep-unstaged/SKILL.md` + `package.json` skills list): Cursor/Claude skill inventories index `skills/*/SKILL.md` only; command-only packaging left agents unable to discover `/sweep-unstaged`.
- **`/sync-advisor` command** (`commands/sync-advisor.md`): the skill now has a
  slash-command entry like `merge-advisor`; measures checkout drift, recommends
  the smallest sync, read-only.

### Removed
- **`rebase-advisor` deprecated alias** (`skills/rebase-advisor/SKILL.md` deleted);
  use `sync-advisor` directly.

## [1.39.0] - 2026-10-13

### Added
- **OST (OpenSpec store PR traceability):** shared SSOT
  `shared/references/engineering-standards/openspec-store-pr-traceability.md` — mandatory
  1:1 chain `TICKET-N → change folder → one store PR → one merge`; forbidden bundling /
  close-without-merge. Wired into PRDS, `/implement` phase-0, anti-patterns,
  `review-open-prs`, and `/clean-code-standards-{setup,audit}`.

### Changed
- **`/ready-to-review-mergeable` protocol:** normative §3a–3c (execute remote review → gate decision → gate green before §5); mapping table vs implement Phase 3; aligned `phase-3-pr-review.md`, config comment, assurance §2b→§3b cross-link, root README.
- **`spike-recommend` / `spec-recommend`:** shared tracker SSOT `references/tracker-selection.md` (#46) — config-first short-circuit; Linear by default; GitHub Issues fallback.
- **`/ready-to-review-mergeable` (breaking semantics):** single pipeline — **tracker issue ID required** in `$ARGUMENTS`; always delegates to `/implement` through **Phase 3 step 12** (skip steps 9–10; no merge / Done / worktree cleanup); **`/assurance:triage pr` (§2b)** before **mandatory remote** PR review; **local review fallback-only** when remote cannot run; exit = **human review handoff**, not merge. Removes branch-only mode. Config: `readyToReview` + `readyToReview.assurance` in `make-no-mistakes.config.example.json`. Protocol aligned with `stop-prs-green.sh` (findings gate; Confidence advisory).
- **`/resolve-open-questions`:** Cursor harness uses **`AskQuestion`** (Claude keeps `AskUserQuestion`); fallback to numbered chat options only if the tool is unavailable. HITL doctrine (`docs/hitl.md`, `.cursor/rules/hitl-doctrine.mdc`) aligned.
- **Repo doctrine:** HITL is a monorepo pillar (`docs/hitl.md`, `/doctrine`, `.cursor/rules/hitl-doctrine.mdc`, CONTRIBUTING + root README) — not toolkit-only. `/merge-advisor` + skill always HITL-ask after the ORDER (no `--execute`); re-measure between merges.
- **`merge-advisor`:** one English `references/merge-advisor/protocol.md` SSOT (removed `skill-protocol.md`); command + skill share it; invocation, merge-commit policy, output language, chain + requirements in one file.

## [1.38.0] - 2026-09-16

### Removed
- **`/opencode-setup`** command + skill — consolidated into bootstrap
  [`setup-opencode.md`](../../shared/bootstrap/references/toolkits-initial-setup/adapters/setup-opencode.md)
  (`/toolkits-initial-setup` or `npx @chimeranext/better-toolkits setup`).

## [1.37.0] - 2026-09-16

### Added
- **`/opencode-setup`** (+ Cursor skill) — **superseded in 1.38.0** by bootstrap `setup-opencode.md`.

## [1.36.1] - 2026-09-09

### Changed
- **`/evaluate-agent-skills`**: worker auto-installs SkillSpector / SkillEvaluator via `uv tool install` when missing (requires `uv`). Opt out with `--no-install`. Tier 3 live eval remains opt-in + HITL. Docs: protocol + `docs/evaluate-agent-skills.md`.

## [1.36.0] - 2026-09-09

### Added
- **`/evaluate-agent-skills`** (+ Cursor skill + `scripts/evaluate-agent-skills.sh`): wrap NVIDIA [SkillSpector](https://github.com/NVIDIA/SkillSpector) / SkillEvaluator as peer CLIs (scan / quality / validate). Protocol SSOT under `references/evaluate-agent-skills/`. Does **not** vendor Apache-2.0 upstream into this BSL tree. Docs: monorepo `docs/evaluate-agent-skills.md`.

### Added
- **`/bug-squash-locally`** — minimal localhost HITL entry; links [semantic UI locator policy](references/bug-squash/semantic-ui-locator-policy.md) and [disconnected pattern library anti-pattern](references/bug-squash/disconnected-pattern-library-anti-pattern.md). Monorepo Cursor thin entry: `.cursor/commands/bug-squash-locally.md`.
- Port from upstream make-no-mistakes **PR #52** (SSOT-aware): ENF efficacy verifier `findHookEfficacyGaps` (`src/audit/verifiers/enforcement-hooks-efficacy.ts`) + tests; detector + thin `/audit-enforcement-hooks` document coverage vs bind.

### Fixed
- Port from upstream make-no-mistakes **PR #66**: `block-git-force-push-no-lease` anchors `-f` as a standalone argument (leading whitespace) so hex-class greps after a plain `git push` are not false positives.

### Skipped
- Upstream DojoCodingLabs/make-no-mistakes-toolkit **PR #58** (teaching-surface discard-stderr sweep + `check-discard-stderr.mjs`): **not ported**. Better-toolkits already ships the multi-harness runtime SSOT in `shared/hooks/stderr/` (Lote 1). PR #58 targets the same defect class at doc-lint time and is tightly coupled to Dojo's `rules.yaml`→`rules.json`/`prepublishOnly` gate; a straight port would duplicate the runtime baseline without matching our SSOT layout. Remaining silenced-stderr examples in `references/` are deferred to a separate SSOT-aware sweep.

### Added
- Port from DojoCodingLabs/make-no-mistakes-toolkit **PR #59** (SSOT-thinned): `/disk-cleanup` + `worktree-cleanup` skill — thin entries → `references/disk-cleanup/protocol.md` + `references/worktree-cleanup/protocol.md`; `scripts/disk-cleanup.sh`, `scripts/worktree-cleanup.mjs` (+ `.d.mts`), `scripts/test-disk-cleanup.sh`, `src/audit/worktree-cleanup.test.ts`.
- Port from DojoCodingLabs/make-no-mistakes-toolkit (merged upstream, multi-harness SSOT-thinned):
  - `parallelize` Cursor skill (multi-harness thin entry → `references/parallelize/protocol.md`)
  - `/merge-advisor` + skill — merge ORDER for a set of open PRs (upstream PR #57 / v1.39.0)
  - `sync-advisor` skill — measure checkout drift before naming the fix (upstream PR #56 / v1.38.0); `rebase-advisor` kept as deprecated alias
  - `/parallelize`, `/explain`, `/handover-pr`, `/observability-audit`, `/secret-generate` (+ `scripts/secret-generate.sh`)
  - Protocol bodies under `references/<name>/protocol.md`; commands/skills are thin entries
- `/pentest-playbook-setup` command — audit/sync pentest playbook wiring (playbook ↔ CI workflows ↔ tenant `securityFindingTriage` config). Modes: `audit`, `sync`, `workflows`, `gaps`. Step 1 of pentest trilogy with `/pentest-runner` and `/triage-security-findings`.
- `/triage-security-findings` command — triage pentest-playbook + CI scanner output into owned tracker issues; pairs with `/pentest-runner`. Tenant scanner catalog in `linear-setup.json` → `securityFindingTriage` (ACME first consumer). No duplicate `implementation-briefs/` files.
- `/repo-hygiene` command + `scripts/repo-hygiene.sh` + `repo-hygiene-advisor` skill — audit/prune merged-PR head branches and enforce `delete_branch_on_merge`. Subcommands: `audit`, `policy`, `prune-remote`, `prune-local`, `all`. Default dry-run; `--apply` to mutate. CLI entry: `make-no-mistakes repo-hygiene …`. GitHub Actions: central scheduled workflow (`.github/workflows/repo-hygiene.yml`, org secret `REPO_HYGIENE_GH_TOKEN`) + reusable per-repo workflow (`repo-hygiene-reusable.yml`) with consumer snippet in `examples/repo-hygiene-consumer-workflow.yml`. Reports append to `$GITHUB_STEP_SUMMARY` and upload as artifact.
- `/hygiene-hooks-setup` command + `hooks/hygiene/pre-linear-save-issue-hygiene.sh` — the hygiene-hooks layer. The hook blocks Linear `save_issue` CREATEs missing full triage (project, assignee, priority≠0, ≥1 label, milestone, explicit non-Backlog state) with exit 2; updates pass through; fail-open without `jq`. **Opt-in per repo** (house pattern): registered plugin-wide on `PreToolUse` matcher `mcp__.*linear.*__save_issue` but no-ops unless `.claude/config/hygiene-hooks.json` sets `"linear_create_hygiene": true`. The command audits a repo for the orphaned-hooks failure mode (hook scripts on disk while `settings.json` carries an empty `hooks` field — scripts never load), installs via the plugin config or a repo-level copy (merge, never clobber; lead approval for shared config), and verifies with a 7-payload synthetic suite plus the opt-in gate cases. Origin: two real incidents — issues created orphaned mid-session, and hook scripts later found orphaned on disk with an unloaded config.
- `/ready-to-review-mergeable` command — dual mode. **Issue-pipeline mode** (primary, when issue IDs are passed): drives each tracker issue to a **bot-approved, mergeable** PR via the `/implement` skill — worktree isolation + HITL on push/PR/merge, a reviewer loop gated by `Confidence ≥ threshold` (default `5.0`; `--confidence` is the relaxer, never silently raised), verdicts read from the PR's `.reviews[*]` (never `.comments[*]`), pipeline state in `.claude/.implement-prs` enforced by the `stop-prs-green.sh` Stop hook, and tracker hygiene with verify-don't-assume on MCP state writes (silent no-ops surface as a "manual flips pending" list; **never sets Done**). **Branch-ready mode** (no issue IDs): leave the current branch PR-ready and mergeable for human review — default Diátaxis front-matter `status: review` when the repo enforces that schema, run CI-equivalent validators, commit autofixes, push, open/update a non-draft PR with optional `Depends on:` chain links. **Never merges.** Complements `/implement` (execution) and `/takeover-pr` (pick up someone else's PR).

## [1.33.0] - 2026-06-08

### Added
- `/handover` command — compose and post (or draft) a structured engineering handover to Slack: hand a body of work (PRs, Linear issues, an incident + root cause, a Draft PR someone else must finish) to a specific teammate for their review/decision. Sibling of `/daily-standup-post-slack`, sharing its house Slack style: `-` bullets (never `•`), hyperlinked PRs/issues, real `<@id|Name>` mentions, Spanish tildes — composed to pass the `slack-unicode-bullets`, `slack-tables-no-codeblock`, and `slack-spanish-tildes` hooks. Adds a verify-don't-remember step (every PR status / base branch / Linear id read fresh, never recalled), one-owner/one-decision framing, and an interactive preview before posting.

## [1.32.0] - 2026-06-03

### Added
- `/audit` meta-dispatcher — runs the full repo-health sweep (all six audit families `SCH → CDC → DDD → ARC → STR → ENF` via `audit-engine`) and delegates the component layer to `atomic-design-toolkit` when installed (composition, not fusion), aggregating one cross-family report.
- `schemas/repo-health-rules.schema.json` — the unified `.repo-health-rules.json` enforcement contract (draft-07): `version`, `enforcementLevel` (`advisory|strict`), and a `families` object keyed by the six namespaces, each an array of `{ id, pattern, message, severity, exemptionMarker }` rules. Superset of `atomic-design-rules.schema.json`. Validated by `repo-health-rules.contract.test.ts`.
- `proposeHookRule` cure-scaffold emitter (`src/audit/cure-scaffold.ts`) — deterministically maps a confirmed `Finding` whose `cure_map` includes `hook` into a `HookRuleProposal` shaped against the rules schema; returns `null` otherwise. This is the foundation of the Phase-2 "hooks first" enforcement step (v1 *proposes* rules; the live PreToolUse/PostToolUse hooks + apply step are Phase-2-later).

## [1.30.0] - 2026-06-02

### Changed
- **README repositioned around `/make-no-mistakes:domain-driven-advisor` as the canonical entry point.** A new "Start here" section sits right after Install (before "What's Inside"), quoting the skill's own description verbatim ("Best first command for a new repo") and listing all six audit families (`SCH`, `CDC`, `DDD`, `ARC`, `STR`, `ENF`) in a single routing table. The deeper teaching section ("Guided repo health") remains as the long-form reference. This makes the front door obvious to a new user without scrolling through the 29-command index first.
- **Marketplace description leads with the advisor.** `marketplace.json` plugin description now opens with "Start with /make-no-mistakes:domain-driven-advisor — the canonical entry point…" instead of burying the audit engine mid-paragraph. Same 29/10/2 component counts (verified: `commands/*.md = 29`, `skills/*/SKILL.md = 10`).

### Notes
- No new commands, skills, or hooks ship in this release — it's a documentation-emphasis pass on top of 1.29.0 (which closed the six-family audit-engine loop). Cut to publish the re-announcement to `#doj-repo-health` and to surface the advisor at the top of the README/marketplace card.

## [1.29.0] - 2026-06-02

### Added
- `/audit-enforcement-hooks` (`ENF`) — the Cure-4 coverage meta-audit: detects absent or misconfigured PreToolUse/PostToolUse enforcement hooks, missing rules config, and structural rules with no hook backing them (closes the detection→enforcement loop). Adds the `findHookCoverageGaps` verifier.

### Changed
- All six audit families are now live in `/domain-driven-advisor` (no more "coming soon"); the `audit-engine` skill description and example session reflect the full family.
- Reconciled the version displays (README `**Version:**` header and `.claude-plugin/marketplace.json`) and refreshed the marketplace command/skill counts.

## [1.28.0] - 2026-06-02

### Added
- `/audit-strangler` (`STR`) — Strangler-Fig migration-health audit for monolith→microservices work (façade, incremental cutover vs big-bang, coexistence, legacy retirement). Adds the `assessStranglerHealth` verifier.

## [1.27.0] - 2026-06-02

### Added
- `/audit-explicit-architecture` (`ARC`) — Explicit Architecture audit (Graça: Hexagonal / Onion / Clean / CQRS); the deterministic core enforces the dependency rule (source dependencies must point inward). Adds the `findDependencyRuleViolations` verifier.

## [1.26.0] - 2026-06-02

### Added
- `/audit-bounded-context` (`DDD`) — bounded-context boundary audit (cross-context imports, domain purity, ubiquitous-language drift). Adds the `findCrossContextImports` verifier.

## [1.25.0] - 2026-06-02

### Added
- `/audit-contract-drift` (`CDC`) — consumer-driven-contract drift audit (producer↔consumer validation schemas that have silently diverged). Adds the `diffValidationSchemas` verifier.

## [1.24.0] - 2026-06-02

### Added
- **Audit-engine foundation.** Shared report contract (`schemas/audit-report-schema.schema.json` + `references/audit-report-schema.md` — the SSOT), the `audit-engine` skill (hybrid LLM-first detection → deterministic + adversarial verification → cure-mapping → four-target emission), `/audit-schema-drift` (`SCH` — 1NF + DRY duplicated-column detection via `findDuplicatedColumns`), and `/domain-driven-advisor` (guided router that recommends which audit(s) to run, then runs a premortem on the aggregated remediation plan).

### Changed
- README "What's Inside" now links every command and skill to its source file; added the `## Guided repo health: /domain-driven-advisor` teaching section.

## [1.23.0] - 2026-05-29

### Added
- **Six new `inline-db-mutation-*` rules extending the scripts-not-DB
  discipline (`feedback_scripts_not_db.md`) beyond Moodle/SSH to every DB
  CLI.** The pre-existing `ssh-db-mutation` rule only caught
  `gcloud compute ssh ... --command=` with Moodle-flavoured payloads
  (`mdl_`, `scorm_`, `php -r`). This release blocks inline mutations
  across the full surface a developer is likely to reach for:
  - `inline-db-mutation-mysql` — `mysql -e "UPDATE/DELETE/..."`,
    `mysql ... < file.sql`, `mysqldump ... | mysql ...`.
  - `inline-db-mutation-psql` — `psql -c "UPDATE/INSERT/ALTER/CREATE/
    GRANT/REVOKE/REPLACE/RENAME"` and `pg_restore`. Complements the
    existing `destructive-db-ops` rule (which already covers DROP /
    TRUNCATE / DELETE FROM via psql).
  - `inline-db-mutation-sqlite` — `sqlite3 path "<mutation>"`.
  - `inline-db-mutation-mongo` — `mongo|mongosh --eval "db.x.<mutating
    method>(...)"` and `mongorestore`.
  - `inline-db-mutation-redis` — `redis-cli SET / DEL / FLUSHDB /
    FLUSHALL / HSET / HDEL / SADD / SREM / LPUSH / RPUSH / ZADD / ZREM /
    EXPIRE / RENAME / MSET / SETEX / SETNX / INCR / DECR / COPY / MOVE /
    UNLINK / RESTORE / EVAL`.
  - `inline-db-mutation-gcloud-sql` — `gcloud sql import sql|csv|bak` and
    `gcloud sql export sql|csv|bak` (export blocked because PII-bearing
    prod exports also belong in versioned scripts).
- **Shared bypass marker `db-mutation-rule`** across all six rules. A single
  consistent escape token keeps the muscle memory cheap.
- **Per-repo escape hatch via `disable_if_repo_file`.** New optional rule
  schema field: when present, the rule no-ops if a sentinel file with
  that exact name exists in the cwd. The inline-DB-mutation family ships
  with `disable_if_repo_file: .no-make-no-mistakes-db-mutation`, so a
  repo whose entire job is inline DB work can opt out with a one-liner
  (`touch .no-make-no-mistakes-db-mutation`). Hardened path validation
  (filename must match `^[a-zA-Z0-9._-]+$`, cannot be `.` / `..`) prevents
  the runtime lookup from escaping the cwd.

### Fixed
- **Inline-DB-mutation regex bypasses** (Greptile PR #25, P1 + Security):
  - `mysql -e"..."` / `mysql --execute="..."` short/long-option-no-space
    shapes now block (spacing between `-e`/`--execute` and the SQL keyword
    is `[[:space:]]*` instead of `[[:space:]]+`).
  - `psql -c"..."` / `psql --command="..."` short/long-option-no-space
    shapes now block.
  - `mongo --eval "db.x.update(...)"` with whitespace inside the quoted JS
    expression now blocks (regex no longer requires the mutation method to
    live inside a single non-space token after `--eval`). `--eval=` shape
    also covered.
  - `gcloud --project=PROD sql export ...` and other variants with global
    flags between `gcloud` and `sql` now block (regex tolerates
    zero-or-more `--flag[=value]` tokens before the `sql` command group).
    Extended in this release to also cover SPACE-separated global flags
    (`--project my-prod`, `--configuration prod`,
    `--impersonate-service-account svc@example.com`, `--account user@...`,
    `--region us-central1`, etc.) — Greptile re-review on PR #25.
- **`disable_if_repo_file` sentinel walks up to repo root** (Greptile PR
  #25, P1). Previously the lookup only checked `./<sentinel>` in the
  process cwd, so a sentinel placed at the documented location (repo
  root) was ignored whenever the hook fired from any subdirectory. The
  lookup now walks upward looking for a `.git` marker (file or
  directory — worktrees use a file) and resolves the sentinel relative
  to that root, with a cwd fallback for non-git deployments. Added
  `hooks/test-sentinel-walkup.sh` to lock the behavior in CI.

### Changed
- `hooks/lib/eval-rule.sh` honours `disable_if_repo_file` between the
  bypass-marker check and the match-condition loop.
- `scripts/build-rules.mjs` validates the new field's shape at build time
  (same kebab-validation defense-in-depth as `bypass_marker`).
- `hooks/rules/README.md` documents the new field and the per-repo escape
  hatch pattern. README.md "Hooks" section now lists the six rules and
  the bypass marker.

### Notes
- 38 rules total (was 32). Tests pass (210 baseline + new inline-DB cases
  + space-separated Cloud SQL flag cases).
- SELECT-only reads (`SELECT`, `SHOW`, `DESCRIBE`, `EXPLAIN`, `KEYS`,
  `GET`, `.find`, `.aggregate`, ...) remain allowed inline. The rules
  only fire on the mutation keyword set per CLI tool.
- Commands that START with `./scripts/`, `bash scripts/`, `./bin/`, or
  `bash bin/` are exempted via `not_pattern` — the principle is
  "versioned scripts: yes; inline one-shots: no". When a wrapper script
  is the invocation surface, the sensitive payload lives in git history.
- Memory ref: `feedback_scripts_not_db.md` (already existed for the
  Moodle-flavoured `ssh-db-mutation` rule; this release simply expands
  the enforcement surface).
- **Parallel-version coordination:** originally claimed `1.17.0`; bumped
  to `1.20.0` after rebasing onto main (which had absorbed 1.17.0–1.19.0),
  then to `1.23.0` after PR #28 (1.21.0), #32 (1.22.0), and #29 merged
  during the rebase window. Used `git merge origin/main --no-edit` per
  policy memory `reference_use_merge_not_rebase_after_team_releases.md`
  (preserves original commit history and avoids re-pushing a rewritten
  branch onto the reviewer's diff).

## [1.22.0] - 2026-05-29

### Added

- **Cure 4b cross-cutting PreToolUse hooks (legacy-ticket).** Three generalized
  hooks distributed via the toolkit so every consumer repo inherits
  cross-cutting defenses, parametrized via a per-repo opt-in config file at
  `.claude/config/cross-cutting-hooks.json`. File absence → all three hooks
  no-op (full backward compatibility). Hooks live in
  `hooks/cross-cutting/` alongside the existing manifest-driven rules:

  - `pre-write-no-cleartext-secret-in-config.sh` — blocks Write/Edit/
    MultiEdit of JSON/YAML/TOML/env config files that introduce
    `${...KEY|SECRET|TOKEN|PASSWORD|...}` placeholders without the
    cure-shape `_FILE` / `_PATH` suffix. Generalized from legacy-ticket's
    openclaw.json-specific version (PR #266 in
    `example-plugin`).
  - `pre-write-cross-repo-schema-ownership.sh` — blocks new SQL
    migrations for tables not owned by this repo, per a config-driven
    `owned_tables` allowlist + `migration_paths` glob. Empty allowlist
    blocks every migration in the configured paths (the gateway pattern,
    where the repo has no migration pipeline). Generalized from
    legacy-ticket's `pre-write-plugin-side-migration.sh`.
  - `pre-write-version-bump-discipline.sh` — blocks multi-step version
    bumps on any pinned dependency by delegating to a per-repo validator
    script. Each entry in the `version_bumps` array names a file
    pattern, version-extraction regex, and validator script. Old version
    is read from the git HEAD blob; new version from the proposed
    content; both via bash native `=~` matching (avoids sed-delimiter
    clashes with regexes containing `/`).

- **Per-surface `defer_to_local_hook` flag (belt-and-braces).** Repos
  that already have a tighter Cure 4a hook for one of these surfaces
  (currently only `example-plugin`) set
  `defer_to_local_hook: true` on the matching config block. The 4b hook
  emits an info-stderr and fail-opens; the 4a hook owns enforcement.
  Lets the config block stay live (visible, documented, ready for the
  day 4a is retired) without firing the looser 4b version.

- **Schema:** `schemas/cross-cutting-hooks.schema.json` (JSON Schema for
  editor autocomplete + CI validation).

- **Bypass markers:** three comment leaders accepted (`#`, `//`, `--`)
  so the marker fits whichever syntax the target file uses. Trailing
  terminator class extended to include backslash so JSON-serialized
  embedded newlines (`marker\n...`) don't break detection.

- **Tests:** `hooks/cross-cutting/tests/test-cross-cutting.sh` — 23
  hermetic fixtures (≥7 per hook) spinning up isolated git repos per
  case; wired into `npm run test-hooks` after the manifest-rules block.
  Total runner now reports 248/248 passing.

- **Docs:** `hooks/cross-cutting/README.md` — opt-in walkthrough,
  surface semantics, bypass markers, belt-and-braces with local 4a
  hooks, three-layer rollback (per-surface disable /
  `CLAUDE_DISABLE_PLUGIN_HOOKS` / plugin pin), fail-open invariants.

### Changed

- `hooks/hooks.json` description updated to surface the new
  `hooks/cross-cutting/` directory alongside `hooks/rules/` and
  `hooks/atomic/`.
- `hooks/hooks.json` PreToolUse `Write|Edit|MultiEdit|NotebookEdit`
  block now registers the 3 cross-cutting scripts AFTER `pre-edit.sh`
  and alongside `hooks/atomic/pre-atomic.sh` (manifest-driven rules run
  first; atomic-design and cross-cutting hooks layer on as siblings).
- `package.json` `files[]` adds `schemas/` and `references/` so the
  JSON Schemas and example configs ship in the npm package (also
  benefits `schemas/atomic-design-rules.schema.json` and
  `references/atomic-design-rules.example.json` from 1.21.0).

### Notes

- Originally targeted `1.20.0` (per the parallel-version note in 1.21.0);
  PR #28 landed first as 1.21.0, so this rebases onto 1.22.0 to preserve
  monotonic ordering. No semantic content change vs. the originally
  proposed 1.20.0.
- Two review fixes from PR #32 (chimera-code-reviewer): replaced GNU-only
  `sed ... //I` with explicit bracket-class spelling (BSD sed
  compatibility on macOS); switched HIGH_IMPACT_RE / CURE_RE from
  quad-backslash escaping to single-quote-plus-interpolation convention.
- Consumer-repo opt-in (config files in `example-platform` and
  `example-plugin`) lands in sibling PRs after `1.22.0`
  publishes. Per legacy-ticket belt-and-braces decision,
  `example-plugin` keeps its existing 4a hooks AND opts in
  with `defer_to_local_hook: true` on all three surfaces; `example-platform`
  opts in with the 4b hooks owning enforcement.
- Refs: legacy-ticket (this work), legacy-ticket (Cure 4a foundation), legacy-ticket
  (4-cure thesis), legacy-ticket (the persistence-freeze incident the
  schema-ownership hook prevents), legacy-ticket (the cleartext-key incident
  the cleartext-secret hook prevents), legacy-ticket (the gateway-version-bump
  chain the version-bump hook prevents).

## [1.21.0] - 2026-05-29

### Added
- **Recovered atomic-design ownership-drift hooks** — the code listed in the
  1.14.0 entry was never actually shipped (changelog entry existed without
  corresponding source). This release lands the real implementation:
  - `hooks/atomic/pre-atomic.sh` — PreToolUse enforcement for atomic-design
    pillar ownership: blocks writes to junk-drawer folders, enforces
    canonical folder names (singular/plural), detects cross-pillar imports
    that bypass declared `shared_pillars`, and warns when an atom file
    contains state/effect/query hooks (Brad Frost stateless-atom rule).
  - `hooks/atomic/post-atomic-drift.sh` — PostToolUse drift telemetry scoped
    to the pillar of the file just written: organism count cap, root-flat
    cap, and duplicate-basename detection across pillars.
  - `schemas/atomic-design-rules.schema.json` — JSON Schema for the
    per-repo `.atomic-design-rules.json` config (pillars, canonical_folders,
    junk_drawers, drift_thresholds, exempt_markers).
  - `references/atomic-design-rules.example.json` — starter config that
    reflects the post-legacy-ticket canonical pillar taxonomy (2026-05-14 audit
    outcome: 9 pillars, `course/` and `courses/` absorbed into `pathways`).
  - `commands/atomic-rules-init.md` — `/atomic-rules-init` slash command for
    bootstrapping atomic-design rules in a target repo.
  - `hooks/atomic/README.md` — operator documentation for both hooks.
  - Wired into `hooks/hooks.json` so consumers get enforcement on plugin
    install with no additional setup beyond placing a config at the repo
    root.
- New section in `skills/spec-recommend/SKILL.md` + anti-examples block
  documenting the recovered atomic-design lineage.

### Notes
- Pillar taxonomy in `references/atomic-design-rules.example.json` matches
  the canonical 9-pillar list established by the legacy-ticket council in the
  2026-05-14 audit (pathways, launchpad, community, projects, marketplace,
  hackathons, events, agent, chimera-score, plus platform as the shared pillar).
  The example only enumerates a subset; consumers configure their own list.
- **Parallel-version coordination:** version `1.20.0` was originally
  reserved for the legacy-ticket Cure 4b cross-repo hooks PR. PR #28
  (this release) landed first as `1.21.0`; legacy-ticket followed as
  `1.22.0` to preserve monotonic ordering. See `[1.22.0]` above.

## [1.19.0] - 2026-05-26

### Added
- New hook: `hooks/pre-bash-stale-push.sh` (warn-only). Fires when a Bash
  tool call is a force-push (`git push --force-with-lease`, `--force`, or
  `-f`) AND the current `HEAD` is more than 5 commits behind the resolved
  base (preferring `origin/HEAD`, falling back to `develop` → `main` →
  `master`). Emits a multi-line stderr warning with a copy-pasteable
  three-line rebase recipe. Never blocks — the hook always exits 0.
  Threshold tunable via `MAKE_NO_MISTAKES_STALE_THRESHOLD` env var. Wired
  into `hooks/pre-bash.sh` after the kill-switch check so
  `CLAUDE_DISABLE_PLUGIN_HOOKS=1` disables it alongside everything else.
- New section in `skills/review-open-prs/SKILL.md`: **My PRs — Stale
  Branches (Drift Risk)**. Surfaces PRs that are >5 commits behind base
  AND have failing CI checks, separately from real CI bugs. Includes a
  matching **Action 2a** in the report's Suggested Course of Action that
  proposes a batched rebase before drilling into the failures —
  drift-induced failures often resolve themselves on rebase, and isolating
  them up front prevents wasted investigation cycles.
- 6 new hook tests in `hooks/test-hooks.sh` covering the stale-push hook
  (non-push silent, in-threshold silent, stale warns, --dry-run skipped,
  -f short form detected, non-force-push silent). Tests are hermetic —
  each spins up a throwaway upstream + local clone in `mktemp -d`.

### Motivation
- **2026-05-20 incident**: legacy-ticket atomic migration moved
  `src/components/agent/ChatWidget.tsx` → `src/components/agent/organisms/ChatWidget.tsx`
  and updated a Vitest fixture in the same atomic merge. PRs in `example-platform`
  that were cut from `develop` BEFORE that merge (#2105 legacy-ticket accordion,
  #2107 VerificationBanner /home suppression, #1713 welcome flow) each kept
  the old test path, so their next CI run failed with
  `ENOENT: src/components/agent/ChatWidget.tsx`. Diagnosis took ~10 minutes
  per PR. Fix was always the same 30-second rebase + force-push-with-lease.
  This release surfaces that drift proactively (hook) and retroactively
  (skill section) so the pattern never has to be diagnosed again.

## [1.18.0] - 2026-05-26

### Added
- **New command `/make-no-mistakes:gemini-code-review`** + worker
  `scripts/gemini-code-review.sh`. A cost-optimized first-pass code review: the
  heavy diff-reading runs on **Gemini 3.5 Flash** (one-shot via a transient
  liteLLM proxy), then the orchestrator (on a Claude model) curates the findings
  against the local repo's `CLAUDE.md`. **Design B** — no nested Claude Code
  agent runs on Gemini, so there is no tool-call-translation fragility. Repo-
  agnostic: base branch auto-detected (`origin/HEAD` → `develop`/`main`/`master`),
  the rubric is generic, and the curation layer adds repo specifics. Secret
  handling via the plugin's own `/secret-input` + `/secret-use` so
  `GEMINI_API_KEY` never leaks into logs.

### Notes
- **Parallel-version coordination:** the `andres/stale-push-hook` branch also
  claims `1.18.0`. Whichever merges first keeps `1.18.0`; the other rebases onto
  the updated `main` and bumps to `1.19.0`.

## [1.17.0] - 2026-05-25

### Added
- **New PreToolUse rule `warn-greptile-review-extraction-by-created-at`
  (Bash).** Warns when a command extracts Greptile review state from
  `gh api .../comments` using chronology-based patterns that silently
  return stale data on re-reviews. The motivating bug (verified twice,
  most recently CIV-728 PR #114 forensic 2026-05-25): Greptile App
  EDITS the same review comment in-place on each re-review, so
  `comment.created_at` is frozen at original posting and only
  `comment.updated_at` moves. Three buggy patterns now trigger the
  warning:
  - `sort_by(.created_at)` / `select` on `.created_at` inside a jq
    expression over Greptile comments.
  - `greptile` + `head -N` / `tail -N` on the same command (implicit
    chronology assumption — "first match wins").
  - `capture("/commit/(?<sha>[0-9a-f]+)")` over a Greptile body — grabs
    the FIRST `/commit/` URL anywhere in the body (often a permalink
    quoted inside a finding), not the authoritative
    `<sub>Last reviewed commit: ...(commit/HASH)</sub>` footer hash.

  The rule's warning message paste-includes the corrective pattern:
  pull HEAD via `gh pr view --json headRefOid`, filter Greptile
  comments to those whose `Last reviewed commit:` footer matches HEAD,
  then `sort_by(.updated_at) | last`. Action is `warn` (not `block`)
  — there are legitimate reasons to look at creation order (e.g.
  auditing posting cadence). Bypass marker:
  `greptile-extraction-acknowledged`.

  Memories: `feedback_greptile_match_head_not_chronology.md`,
  `feedback_tail_with_desc_ordering.md`.

## [1.16.0] - 2026-05-20

### Added
- **Three new rules in `spike-recommend` (Rules 11, 12, 13) from the
  legacy-ticket + legacy-ticket canonical-URL migration session in `example-platform`
  (2026-05-20).** Briefs touching URL canonical migrations or coexisting
  with an in-flight PR must now satisfy:
  - **Rule 11 — Predict semantic conflicts, not just file conflicts.**
    When a brief references an in-flight PR, the "Known Pitfalls" /
    "Technical Constraints" sections must enumerate the SEMANTIC contracts
    both PRs touch (URL shapes, type signatures, state schemas, edge
    function payload shapes, event names) — not just file paths. The
    motivating bug: a subagent on legacy-ticket predicted "7 shared files will
    conflict" with legacy-ticket; the actual file conflict count was close (6),
    but the real drift was semantic — legacy-ticket's canonical URL shape vs
    legacy-ticket's forum URL builders silently diverged with zero file overlap.
  - **Rule 12 — Verify URL-builder output matches the declared Route mount.**
    When a brief covers a URL canonical migration, Acceptance Criteria must
    include an explicit `matchPath` check that `buildXxxUrl(...)` output is
    reachable via its declared `ROUTES.X` template. Reference test:
    `src/utils/__tests__/url-builders-match-routes.test.ts` in `example-platform`.
    The motivating bug: Greptile P1 on legacy-ticket (commit `dbd8a1d04`) —
    `courseBasePath = '/courses/:slug'` produced URLs like
    `/courses/X/Y/workbook` that had NO matching `<Route>` mount.
  - **Rule 13 — Use `useAuth().isAuthenticated` for chrome decisions, not
    URL-prefix string detection.** Briefs that propose auth-aware page
    chrome must require `useAuth()` branching inside a single wrapper
    component (the CoursePage / CourseDetailPage pattern), not a
    `PUBLIC_*_ROUTE_PREFIXES` string list. The motivating bug: legacy-ticket's
    first attempt put `/courses` in `PUBLIC_COURSE_ROUTE_PREFIXES` and
    made every visitor — authed and anon — see the public layout, losing
    the app shell for authed users on the canonical course URL.
    Fix in `example-platform` commit `dbd8a1d04`.
- **`implement-advisor` CHANGELOG note** flagging that the redaction-quality
  gate is no longer sufficient on its own for canonical-URL migration
  issues with in-flight overlap — the brief must also satisfy spike-recommend
  Rules 11 + 12 to be considered "implementation-ready".

### Notes
- These rules complement the parallel `example-platform` PR
  (`andres/canonical-url-lessons-hooks`) which adds:
  - `.claude/hooks/pre-write-routes-yaml-canonical.sh` — pre-write hook
    blocking `content_types.<X>.canonical: /app/...` (the canonical URL
    must never carry the legacy `/app/` prefix per the legacy-ticket thesis).
  - `src/utils/__tests__/url-builders-match-routes.test.ts` — Vitest test
    asserting every `buildXxxUrl` reaches its declared route template via
    `matchPath`. This is the reference implementation cited by Rule 12.
- Defense-in-depth (legacy-ticket three-layer drift thesis, Cure 4):
  - **Toolkit level (this PR)** — cross-repo enforcement; any toolkit
    consumer that runs `/spike-recommend` for a canonical-URL migration
    gets the gates above embedded in the brief.
  - **Repo level (parallel `example-platform` PR)** — local hook + Vitest test
    enforce the same contracts in the example-platform repo even if this toolkit
    isn't installed.

## [1.15.0] - 2026-05-14

### Added
- New rule: `warn-version-readme-changelog-sync` (Tier 2 — warn). Fires on
  `Write` / `Edit` / `MultiEdit` to `package.json`, `plugin.json`,
  `marketplace.json`, `.claude-plugin/plugin.json`, or
  `.claude-plugin/marketplace.json` when the written content includes a
  `"version": "X.Y.Z"` field, and warns the agent to also update `README.md`
  (the visible `Version:` line) and `CHANGELOG.md` in the same change. Closes
  the gap PR #21 exposed: the toolkit shipped 1.1.0 → 1.14.0 with no visible
  version surface (no README line, no CHANGELOG, no git tags); without this
  rule the same drift would reappear on every future bump. Bypass marker:
  `version-readme-changelog-sync`.

### Notes
- Defense-in-depth (legacy-ticket three-layer drift thesis, Cure 4):
  - **Toolkit level (this PR)** — cross-repo enforcement; any consumer of
    the toolkit inherits the rule and gets the warning on every manifest bump.
  - **Repo level (parallel `example-platform` PR)** — local `PostToolUse` hook
    `.claude/hooks/post-write-version-readme-sync.sh` enforces the same
    invariant in the example-platform repo even if this toolkit isn't installed.
- Dogfooding: this version itself is being shipped via the rule it adds —
  `README.md` "Version" line and `CHANGELOG.md` entry are updated alongside
  the manifest bumps in the parent commits. If the rule were not warning,
  the 1.15.0 release would already have re-introduced the same drift PR #21
  fixed.
- 32 rules total (was 31). 210 / 210 tests pass.

## [1.14.0] - 2026-05-14

> **Note:** The source files described in this entry were never actually
> committed in 1.14.0 — only the version bump and keyword changes landed.
> The implementation was recovered and shipped in **1.21.0** (see entry
> above). Treat this entry as the intent record; treat 1.21.0 as the
> shipped record.

### Added
- Atomic-design enforcement hooks: `hooks/atomic/pre-atomic.sh`,
  `hooks/atomic/post-atomic-drift.sh` — per-repo PreToolUse + PostToolUse
  enforcement to prevent atomic-design ownership drift across pillars
  (legacy-ticket Cure 4b, cross-repo cure).
- Schema: `schemas/atomic-design-rules.schema.json`.
- Slash command: `/make-no-mistakes:atomic-rules-init` for bootstrapping
  atomic-design rules in a target repo.
- New keywords on `plugin.json` + `marketplace.json`: `atomic-design`,
  `ownership-enforcement`.

### Changed
- `package.json` `files` array now ships `schemas/` and `references/` so the
  hooks framework has everything it needs at install time.
- Bumped `plugin.json` 1.11.0 → 1.14.0 and `marketplace.json` 1.12.0 → 1.14.0
  to align with `package.json` (pre-existing drift between the three manifests).

## [1.12.0] - 2026-05-13

### Added
- `/make-no-mistakes:implement` now enforces HITL (human-in-the-loop) checkpoints
  for push, PR open, merge, Linear → Done, and worktree cleanup — each step
  requires explicit per-action approval rather than blanket authorization
  ([PR #20](https://github.com/chimeranext/make-no-mistakes-toolkit/pull/20)).
- Tracker-canonical brief generation: the sidebar (Labels / Properties / Branch)
  is the single source of truth for metadata; issue body is canonical only for
  narrative ([PR #20](https://github.com/chimeranext/make-no-mistakes-toolkit/pull/20)).

### Skipped
- `1.13.0` — intentionally skipped, no commit ever carried this number.

## [1.11.0] - 2026-05-10

### Added
- New rule: `warn-bash-mutation-without-leading-cd` — warns when a Bash call
  starting with a state-mutating command is missing a leading `cd` (catches the
  bare-`git`-in-wrong-cwd footgun)
  ([PR #19](https://github.com/chimeranext/make-no-mistakes-toolkit/pull/19)).

## [1.10.0] - 2026-05-10

### Added
- 6 Tier 2 discipline rules in `hooks/rules/rules.yaml`
  ([PR #18](https://github.com/chimeranext/make-no-mistakes-toolkit/pull/18)).

### Changed
- Hook rule schema extended with `old_string` matcher field for Edit-tool rules
  ([PR #18](https://github.com/chimeranext/make-no-mistakes-toolkit/pull/18)).

## [1.9.0] - 2026-05-10

### Added
- 5 anti-foot-shoot block rules (Tier 1) in `hooks/rules/rules.yaml`
  ([PR #17](https://github.com/chimeranext/make-no-mistakes-toolkit/pull/17)).

## [1.8.0] - 2026-05-09

### Added
- New rule: `warn-curl-mutating-supabase-rest` — blocks raw `curl` mutations
  against the Supabase REST API in favor of migrations
  ([PR #16](https://github.com/chimeranext/make-no-mistakes-toolkit/pull/16)).

## [1.7.0] - 2026-05-09

### Added
- 4 migration-discipline PreToolUse rules in `hooks/rules/rules.yaml`
  ([PR #15](https://github.com/chimeranext/make-no-mistakes-toolkit/pull/15)).

## [1.6.0] - 2026-05-09

### Added
- `/make-no-mistakes:implement` makes OpenSpec mandatory when configured
  (Phase 0 enforcement) ([PR #13](https://github.com/chimeranext/make-no-mistakes-toolkit/pull/13)).
- 4 design-system PreToolUse rules in `hooks/rules/rules.yaml` (legacy-ticket) —
  shipped on the 1.5.0 line but bundled here for completeness; the version bump
  to 1.6.0 happened in PR #13 immediately after
  ([PR #14](https://github.com/chimeranext/make-no-mistakes-toolkit/pull/14)).

## [1.5.0] - 2026-05-05

### Added
- Manifest-driven PreToolUse + PostToolUse hooks framework — declarative
  `hooks/rules/rules.yaml` + `scripts/build-rules.mjs` build step + 10 Tier 1
  rules at launch (covers SSH+DB, manual prod, minified build, secret leaks,
  Slack format, etc.) ([PR #9](https://github.com/chimeranext/make-no-mistakes-toolkit/pull/9)).

## [1.4.1] - 2026-05-05

### Changed
- Genericize toolkit examples — strip Chimera-specific references from
  user-facing skill prompts and command docs so the toolkit installs cleanly
  in any org ([PR #8](https://github.com/chimeranext/make-no-mistakes-toolkit/pull/8)).

### Added (shipped on the 1.4.0 line, before this version bump)
- `/premortem` command + premortem skill — runs a "already failed 6 months
  from now" exercise and produces a revised plan with blind spots exposed
  ([PR #12](https://github.com/chimeranext/make-no-mistakes-toolkit/pull/12)).

## [1.4.0] - 2026-04-27

### Added
- `/prioritize` command — MoSCoW + RICE-adapted prioritization for issues
  within a pillar.
- Cross-platform `/secret-input` stash — OS-native GUI prompts
  (Linux zenity/kdialog/pinentry, macOS osascript, Windows Get-Credential)
  with mode-0600 staging; values never appear in conversation log or
  terminal history.
- Companion commands: `/secret-use` (run one command with stashed secret as
  env var) and `/secret-clear` (wipe via shred/rm -P/random-overwrite)
  ([PR #7](https://github.com/chimeranext/make-no-mistakes-toolkit/pull/7)).

## [1.3.1] - 2026-04-17

### Added
- Forward-compat `priority` frontmatter field on commands (no-op for now,
  documents intent for future ordering work)
  ([PR #6](https://github.com/chimeranext/make-no-mistakes-toolkit/pull/6)).

## [1.3.0] - 2026-04-17

### Added
- `/make-no-mistakes:implement` documents inline sub-agent dispatch as the
  primary parallelization mode (over worktrees + agent teams for cheap
  parallel reads) ([PR #5](https://github.com/chimeranext/make-no-mistakes-toolkit/pull/5)).

## [1.2.2] - 2026-04-12

### Added
- Label validation rules on `spike-recommend`, `spec-recommend`, and
  `linear-projects-setup` — catches stale/missing Linear labels before they
  cause downstream confusion.

## [1.2.1] - 2026-04-12

### Added
- `implement-advisor` skill — auto-suggests `/make-no-mistakes:implement`
  when the user describes Linear-issue-style work in natural language.

## [1.2.0] - 2026-04-06

### Added
- `/e2e-test-preview` command — launches a Qt-based (PySide6) visual previewer
  for `test-suite.json` files with interactive filtering, detail pane, and
  CSV export.

### Fixed (shipped on the 1.2.0 line)
- `/daily-standup-*` commands always read/write from `~/Escritorio` without
  exceptions (rolled back the previous `~/Desktop` localization).
- `slack-config.example.json` recreated without the `standupFile` key
  (which had moved to a different config layer).

## [1.1.0] - 2026-03-30

### Added
- Initial release of the `make-no-mistakes-toolkit` Claude Code plugin.
- Slash commands at launch: `/implement`, `/rebase`, `/takeover-pr`,
  `/daily-standup-*`, `/remind`, `/goodmorning`, `/goodnight`, `/summarize`,
  `/pending-left`, `/e2e-test-builder`, `/e2e-test-runner`, `/pentest-runner`,
  `/linear-projects-setup`, and others.
- Mandatory new branch + worktree enforcement for every issue worked through
  `/make-no-mistakes:implement`.
- `slack-config.example.json` template for the standup commands.
- Installation routes: `claude plugin marketplace add ChimeraNext/make-no-mistakes-toolkit`
  for Claude Code, and `npx @lapc506/make-no-mistakes install` for OpenCode.

### Fixed (shipped on the 1.1.0 line)
- Correct plugin install instructions and update docs
  ([PR #1](https://github.com/chimeranext/make-no-mistakes-toolkit/pull/1)).
- `/takeover-pr` command for picking up teammate PRs in a specific repo
  ([PR #2](https://github.com/chimeranext/make-no-mistakes-toolkit/pull/2)).
- `/takeover-pr` added to README; `/goodmorning` + `/goodnight` localized to
  English ([PR #3](https://github.com/chimeranext/make-no-mistakes-toolkit/pull/3)).

### Documented (shipped on the 1.2.2 line)
- Product Owner Extension (SPOPC) roadmap section in README
  ([PR #4](https://github.com/chimeranext/make-no-mistakes-toolkit/pull/4)).

[Unreleased]: https://github.com/chimeranext/make-no-mistakes-toolkit/compare/v1.33.0...HEAD
[1.33.0]: https://github.com/chimeranext/make-no-mistakes-toolkit/releases/tag/v1.33.0
[1.32.0]: https://github.com/chimeranext/make-no-mistakes-toolkit/releases/tag/v1.32.0
[1.30.0]: https://github.com/chimeranext/make-no-mistakes-toolkit/releases/tag/v1.30.0
[1.29.0]: https://github.com/chimeranext/make-no-mistakes-toolkit/releases/tag/v1.29.0
[1.28.0]: https://github.com/chimeranext/make-no-mistakes-toolkit/releases/tag/v1.28.0
[1.27.0]: https://github.com/chimeranext/make-no-mistakes-toolkit/releases/tag/v1.27.0
[1.26.0]: https://github.com/chimeranext/make-no-mistakes-toolkit/releases/tag/v1.26.0
[1.25.0]: https://github.com/chimeranext/make-no-mistakes-toolkit/releases/tag/v1.25.0
[1.24.0]: https://github.com/chimeranext/make-no-mistakes-toolkit/releases/tag/v1.24.0
[1.23.0]: https://github.com/chimeranext/make-no-mistakes-toolkit/releases/tag/v1.23.0
[1.22.0]: https://github.com/chimeranext/make-no-mistakes-toolkit/releases/tag/v1.22.0
[1.21.0]: https://github.com/chimeranext/make-no-mistakes-toolkit/releases/tag/v1.21.0
[1.14.0]: https://github.com/chimeranext/make-no-mistakes-toolkit/releases/tag/v1.14.0
[1.12.0]: https://github.com/chimeranext/make-no-mistakes-toolkit/releases/tag/v1.12.0
[1.11.0]: https://github.com/chimeranext/make-no-mistakes-toolkit/releases/tag/v1.11.0
[1.10.0]: https://github.com/chimeranext/make-no-mistakes-toolkit/releases/tag/v1.10.0
[1.9.0]: https://github.com/chimeranext/make-no-mistakes-toolkit/releases/tag/v1.9.0
[1.8.0]: https://github.com/chimeranext/make-no-mistakes-toolkit/releases/tag/v1.8.0
[1.7.0]: https://github.com/chimeranext/make-no-mistakes-toolkit/releases/tag/v1.7.0
[1.6.0]: https://github.com/chimeranext/make-no-mistakes-toolkit/releases/tag/v1.6.0
[1.5.0]: https://github.com/chimeranext/make-no-mistakes-toolkit/releases/tag/v1.5.0
[1.4.1]: https://github.com/chimeranext/make-no-mistakes-toolkit/releases/tag/v1.4.1
[1.4.0]: https://github.com/chimeranext/make-no-mistakes-toolkit/releases/tag/v1.4.0
[1.3.1]: https://github.com/chimeranext/make-no-mistakes-toolkit/releases/tag/v1.3.1
[1.3.0]: https://github.com/chimeranext/make-no-mistakes-toolkit/releases/tag/v1.3.0
[1.2.2]: https://github.com/chimeranext/make-no-mistakes-toolkit/releases/tag/v1.2.2
[1.2.1]: https://github.com/chimeranext/make-no-mistakes-toolkit/releases/tag/v1.2.1
[1.2.0]: https://github.com/chimeranext/make-no-mistakes-toolkit/releases/tag/v1.2.0
[1.1.0]: https://github.com/chimeranext/make-no-mistakes-toolkit/releases/tag/v1.1.0
