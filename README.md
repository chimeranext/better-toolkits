# better-toolkits

[![Stars](https://img.shields.io/github/stars/chimeranext/better-toolkits)](https://github.com/chimeranext/better-toolkits)
[![Issues](https://img.shields.io/github/issues/chimeranext/better-toolkits)](https://github.com/chimeranext/better-toolkits/issues)
[![Website](https://img.shields.io/website?url=https%3A%2F%2Ftoolkits.chimeranext.dev&label=toolkits.chimeranext.dev)](https://toolkits.chimeranext.dev)
[![License: BSL-1.1](https://img.shields.io/badge/license-BSL--1.1-important)](LICENSE)
[![Version](https://img.shields.io/badge/version-0.2.7-blue)](.claude-plugin/marketplace.json)

> Source-available **harness-agnostic** toolkits monorepo — **pick the toolkits your startup needs.**

A curated set of battle-tested agent toolkits — each independently installable —
consolidated into one marketplace. They run across **OpenCode, Claude Code, and
Cursor** (one protocol contract, N harness wire-ups). Instead of chasing ten
standalone repositories, you add **one** marketplace and install exactly the
toolkits your startup needs, from problem validation through go-to-market.
Inspired by the "pick-your-stack" experience of
[create-better-t-stack](https://www.better-t-stack.dev/) and a sibling to
[better-microservices](https://github.com/chimeranext/better-microservices).

## Engineering Standards

The monorepo vendors engineering standards; the **canonical index** (adoption
order, scope, SSOT links) lives at
[`shared/references/engineering-standards/index.md`](shared/references/engineering-standards/index.md).
Adopted in order:

1. [Domain-Sliced Module Structure (DSMS)](shared/references/engineering-standards/dsms-ifs-cps.md#dsms—domain-sliced-module-structure)
2. [Domain-Driven Design (DDD)](shared/references/engineering-standards/domain-driven-design.md)
3. [Intra-File Structure (IFS)](shared/references/engineering-standards/dsms-ifs-cps.md#ifs—intra-file-structure)
4. [Categorized Public Surface (CPS)](shared/references/engineering-standards/dsms-ifs-cps.md#cps—categorized-public-surface)
5. [Code Comment Convention (CCC)](shared/references/engineering-standards/code-comment-convention.md)
6. [Copyright/License Header (CLH)](shared/references/engineering-standards/copyright-license-header.md)
7. [Conventional Commits (CvC)](shared/references/engineering-standards/conventional-commits.md)
8. [Commit Logic Groups (CLG)](shared/references/engineering-standards/commit-logic-groups.md)
9. [Pre-Commit Hooks (PCH)](shared/references/engineering-standards/pre-commit-hooks.md)
10. [Pull Request Description Standards (PRDS)](shared/references/engineering-standards/prds.md)
11. [Branching Strategy (BrS)](shared/references/engineering-standards/branching-strategy.md)
12. [Worktree Discipline (WTD)](shared/references/engineering-standards/worktree-discipline.md)
13. [Stop-on-Anomaly (Jidoka)](shared/references/engineering-standards/jidoka.md)
14. [Stderr/Stream Standards (StS)](shared/references/engineering-standards/stderr-stream-standards.md)
15. [GitFlow + Trunk-based (GGT)](shared/references/engineering-standards/gitflow-trunk.md)
16. [QA Traceability, four layers (QT4L)](shared/references/engineering-standards/qa-traceability-four-layers.md)
17. [Anti-Fragility via Fault Injection (AFIF)](shared/references/engineering-standards/anti-fragility-fault-injection.md)
18. [OpenSpec store PR traceability (OST)](shared/references/engineering-standards/openspec-store-pr-traceability.md)
19. [Repository Drift Prevention (RDP)](shared/references/engineering-standards/repository-drift-prevention.md)
20. [Checksum Hygiene (CHH)](shared/references/engineering-standards/checksum-hygiene.md)
21. [Semantic Versioning policy (SemVer)](shared/references/engineering-standards/semver.md)
22. [Main Protections & HITL Merge Guard (MPH)](shared/references/engineering-standards/main-protections-hitl.md)
23. [Build-Artifact Gitignore (BGI)](shared/references/engineering-standards/build-artifacts-gitignore.md)
24. [Ops Documentation Taxonomy (ODT)](shared/references/engineering-standards/ops-documentation-taxonomy.md)
25. [No-Squash Merge (NSQ)](shared/references/engineering-standards/no-squash-merge.md)
26. [Formal Model TLA+ (TFM)](shared/references/engineering-standards/formal-model-tla.md)
27. [CI Security & Standards (CIS)](shared/references/engineering-standards/ci-security-standards.md)
28. [Release Cut (REL)](shared/references/engineering-standards/release-cut.md)
29. [Feature Flag Families (FFF)](shared/references/engineering-standards/feature-flag-families.md)
30. [Local Truth is not Ground Truth (LTGT)](shared/references/engineering-standards/local-vs-ground-truth.md)
31. [No Deprecated Agent Shims](shared/references/engineering-standards/no-deprecated-agent-shims.md)
32. [CODEOWNERS Replication Workflow](shared/references/engineering-standards/codeowners-replication-workflow.md)
33. [Bilingual Issue Brief (BIB)](shared/references/engineering-standards/bilingual-issue-brief.md)
34. [Test Assertion Standards (TAS)](shared/references/engineering-standards/test-assertion-standards.md)
35. [Dependency Caching (DPC)](shared/references/engineering-standards/dependency-caching.md)
36. [Customer-Facing Management Docs (CFM)](shared/references/engineering-standards/customer-facing-management-docs.md)
37. [Español Técnico Simplificado (ESP-TS)](shared/references/esp-ts/README.md)
38. [ASD Simplified Technical English (ASD-STE100)](shared/references/asd-ste100/README.md)
39. [Easy Approach to Requirements Syntax (EARS)](shared/references/ears/README.md)
40. [BDD scenario lint (BDD-assert)](shared/references/bdd/README.md)
41. [Vault-first PDF export (Pandoc-export)](shared/references/pandoc-export/README.md)
45. [Docusaurus Site Standards (DSS)](shared/references/engineering-standards/docusaurus-site-standards.md)

## Table of Contents

- [Engineering Standards](#engineering-standards)
- [Quick start (install bootstrap first)](#quick-start-install-bootstrap-first)
- [Multi-harness SSOT](#multi-harness-ssot)
- [HITL (repo doctrine)](#hitl-repo-doctrine)
- [Install](#install)
- [Toolkits](#toolkits)
- [MCP servers in this monorepo](#mcp-servers-in-this-monorepo)
- [Repository layout](#repository-layout)
- [Why one monorepo?](#why-one-monorepo)
- [History](#history)
- [Legal Disclaimer & Terms of Use](#legal-disclaimer--terms-of-use)

## Quick start (install per harness)

One-liner per harness — the only canonical install paths (bash; PowerShell uses the `.ps1` asset with `iex`):

```bash
curl -fsSL https://toolkits.chimeranext.dev/install-opencode.sh | bash
curl -fsSL https://toolkits.chimeranext.dev/install-claude.sh   | bash
curl -fsSL https://toolkits.chimeranext.dev/install-cursor.sh   | bash
curl -fsSL https://toolkits.chimeranext.dev/install-pi.sh       | bash
```

PowerShell equivalents: `irm https://toolkits.chimeranext.dev/install-<harness>.ps1 | iex`.

Claude Code compatibility (secondary, not canonical): the marketplace plus the bootstrap plugin still work.

```bash
claude plugin marketplace add chimeranext/better-toolkits
claude plugin install better-toolkits-bootstrap@better-toolkits
# Then in Claude Code or Cursor:
# /toolkits-initial-setup
```

Protocol SSOT: [`shared/bootstrap/references/toolkits-initial-setup/protocol.md`](shared/bootstrap/references/toolkits-initial-setup/protocol.md) — detect → audit → propose → **HITL ask** → install → verify.

## Multi-harness SSOT

One protocol markdown contract (`references/` + thin entries). One stderr detector. N harness wire-ups — Claude Code, Cursor, OpenCode2, Antigravity, and friends. Not a Cursor-vs-Claude dichotomy.

- Contract: [`docs/multi-harness-ssot.md`](docs/multi-harness-ssot.md)
- Agent rules per harness: `shared/bootstrap/scripts/sync-agent-rules.sh` (`--check`, `--copy`, `--global`) — materializes
  `shared/references/engineering-standards/` (or repo `.agents/rules/`) as `.cursor/rules/*.mdc` + `.claude/rules/*.md`; wired into setup as the `agent-rules-sync` step.
- OpenSpec / OPSX: [`openspec/`](openspec/) — `/opsx-propose`, `/opsx-apply`, … ([OPSX docs](https://github.com/Fission-AI/OpenSpec/blob/main/docs/opsx.md))
- Example change: [`openspec/changes/2026-08-20-multi-harness-ssot/`](openspec/changes/2026-08-20-multi-harness-ssot/)
- Bootstrap OpenSpec: [`openspec/changes/2026-09-16-shared-bootstrap-toolkits-initial-setup/`](openspec/changes/2026-09-16-shared-bootstrap-toolkits-initial-setup/)
- Agent stores: `~/.agents/llm-providers.toml` (ranking + providers, no secrets) and `~/.agents/secrets.env` (`0600`, values only), resolved by `shared/scripts/llm-providers.py`. Harness configs (e.g. `opencode.json`) are materialized from that ranking by the controller; opencode itself never reads the TOML. Contract: [`shared/bootstrap/references/agent-secret-store/protocol.md`](shared/bootstrap/references/agent-secret-store/protocol.md)
- Public doctrine: [toolkits.chimeranext.dev/doctrine](https://toolkits.chimeranext.dev/doctrine/)

## HITL (repo doctrine)

**Human-in-the-loop is the other pillar** of this monorepo — orthogonal to multi-harness SSOT. After a plan whose natural next step mutates shared state, agents **ask and wait**. No buried `--execute`. Canonical: [`docs/hitl.md`](docs/hitl.md). Cursor agents: [`.cursor/rules/hitl-doctrine.mdc`](.cursor/rules/hitl-doctrine.mdc).

### Issue → PR → human review (`ready-to-review-mergeable`)

With **make-no-mistakes** installed, the delivery gate before a human merges on GitHub is
`/make-no-mistakes:ready-to-review-mergeable <ISSUE-ID>` — **issue ID required**, **never merge** from the command.

Order: **`/implement` (Phase 3 through step 12, skip 9–10)** → **`/assurance:triage pr`** → **execute remote PR review (§3b) until gate green (§3c)** → **local review only if remote unavailable** → **handoff (Linear In Review)**.

Mermaid SSOT: [`toolkits/make-no-mistakes-toolkit/references/ready-to-review-mergeable/protocol.md`](toolkits/make-no-mistakes-toolkit/references/ready-to-review-mergeable/protocol.md) (section **Pipeline overview**). Config: `readyToReview` in [`make-no-mistakes.config.example.json`](toolkits/make-no-mistakes-toolkit/commands/make-no-mistakes.config.example.json). Assurance hub: [`toolkits/assurance-toolkit/references/triage/protocol.md`](toolkits/assurance-toolkit/references/triage/protocol.md).

#### Local PR review (`/local-pr-review`) — when remote review is unavailable

Whe the remote PR review gate is unavailable (no bots, CI down, or a pre-PR
check), `**/local-pr-review**` runs a fully-local AI review of the current branch
diff — one LLM inference via NVIDIA NIM, never posting to GitHub. Default verdict
is **APPROVE / REQUEST_CHANGES** with P1–P4 findings and a confidence score
(`<!--heimdall:confidence:{...}-->`).

- Engine: [`shared/heimdall/`](shared/heimdall/) — protocol SSOT: [`shared/references/heimdall/protocol.md`](shared/references/heimdall/protocol.md)
- NIM catalog is validated on every run; a stale chain (e.g. `kimi-k2.6` gone)
  surfaces as a WARN, and the adversarial chain is ordered by measured latency
  (nemotron lightning → ultra → deepseek → glm as of 2026-10-28).
- Default key: `staging` → `NVIDIA_API_KEY_INTERNAL_STAGING` in `~/.agents/.heimdall.env`
  (precedence: user scope → repo → env).

### Main selling point — stderr baseline

Agents that discard stderr (`2>/dev/null`, bare `2>&1` without a log sink) hide failures. Every toolkit in this monorepo vendors [`shared/hooks/stderr/`](shared/hooks/stderr/) and registers it on install. **On by default; opt-out** via `MNM_DISABLE_STDERR_HOOK=1`, `.claude/config/stderr-hooks.json` → `{"preserve_stderr": false}`, or OpenCode `"plugins": ["-local.mnm-no-stderr-redirect"]`.

#### Claude Code (plugin hooks)

Install any marketplace toolkit — its `hooks/hooks.json` already wires PreToolUse `Bash` → the stderr adapter:

```bash
claude plugin marketplace add chimeranext/better-toolkits
claude plugin install make-no-mistakes@better-toolkits
# or instructional-design-toolkit, aaarrr-flywheel-toolkit, …
```

Verify the plugin root contains `hooks/stderr/adapters/claude-pre-bash.sh`. No extra step when using the published plugins.

From a local clone (dev):

```bash
# Plugin path example — point Claude at the toolkit directory that includes hooks/
# The shipped hooks.json entry is:
#   bash ${CLAUDE_PLUGIN_ROOT}/hooks/stderr/adapters/claude-pre-bash.sh
```

#### Cursor (`beforeShellExecution`)

1. Clone this repo (or copy `shared/hooks/stderr` / any toolkit’s `hooks/stderr`).
2. Register a user or project hook:

```json
{
  "version": 1,
  "hooks": {
    "beforeShellExecution": [
      {
        "command": "bash ${workspaceFolder}/shared/hooks/stderr/adapters/cursor-before-shell.sh"
      }
    ]
  }
}
```

Put that in `.cursor/hooks.json` (project) or your user hooks config. Adjust the path if you only vendored a single toolkit (`toolkits/<name>/hooks/stderr/adapters/cursor-before-shell.sh`).

#### OpenCode2 (file plugin)

Prefer **`/toolkits-initial-setup`** or **`curl -fsSL https://toolkits.chimeranext.dev/install-<harness>.sh | bash  # <harness> = opencode | claude | cursor`** —
audits and merges **one** stderr adapter into OpenCode’s `"plugins"` array (optional
`--also-npm` for the four CLI packages). Protocol:
[`shared/bootstrap/references/toolkits-initial-setup/adapters/setup-opencode.md`](shared/bootstrap/references/toolkits-initial-setup/adapters/setup-opencode.md).

Manual equivalent — absolute path in `~/.config/opencode/opencode.jsonc` (or project):

```jsonc
{
  "plugins": [
    "/absolute/path/to/better-toolkits/shared/hooks/stderr/adapters/opencode-plugin.ts"
  ]
}
```

Toolkits that ship an npm CLI (`make-no-mistakes`, `atomic-design`, `business-model`, `app-gtm-release`) still need this file-plugin line for stderr — their `npx … install` registers the package plugin; stderr is the local adapter above. Claude `hooks.json` is **not** loaded by OpenCode. See [`docs/opencode-stderr.md`](docs/opencode-stderr.md).

#### Sanity check

```bash
python3 shared/hooks/stderr/detect.py --command 'gh api … 2>/dev/null'   # exit 2 = blocked
python3 shared/hooks/stderr/detect.py --command 'cmd 2>&1 | tee run.log' # exit 0 = allowed
```

## Install

Add the marketplace once, then install any toolkit by its **plugin name**:

```bash
claude plugin marketplace add chimeranext/better-toolkits
claude plugin install <plugin-name>@better-toolkits
```

The plugin name usually matches the directory, but not always — `app-gtm-release-toolkit`
installs as `app-gtm-release`, and `make-no-mistakes-toolkit` installs as `make-no-mistakes`.
The authoritative list of installable names lives in
[`.claude-plugin/marketplace.json`](.claude-plugin/marketplace.json). Each toolkit
`package.json` `"skills"` field lists the skill folders for the skills CLI:

```bash
npx skills add chimeranext/better-toolkits --all -g
npx skills add chimeranext/better-toolkits --skill merge-advisor --agent '*' -g -y
```

Landing + doctrine:
**https://toolkits.chimeranext.dev** (GitHub Pages + custom domain; see [`apps/web/README.md`](apps/web/README.md)).

Discovery / Build with Claude listing prep (external marketplace — not vendoring into
their `plugins/` tree): [`docs/buildwithclaude-marketplace.md`](docs/buildwithclaude-marketplace.md).

## Toolkits

Listed in priority order. Each toolkit keeps its **own license** — see the `LICENSE` file
inside its `toolkits/<name>/`. Every declared license is **BSL-1.1** (Business Source
License 1.1), which converts to the **Non-Profit Open Software License 3.0** five years
after each version is published. © 2026 Luis Andres Pena Castillo.

### [make-no-mistakes-toolkit](toolkits/make-no-mistakes-toolkit/) `v1.33.0`

The disciplined dev lifecycle — one plugin to make no mistakes.

#### What you get

- **Repo-health audit engine** — a six-family sweep (schema-drift, contract-drift, DDD boundary leakage, explicit-architecture, strangler-fig migration, enforcement-hooks) fronted by `/domain-driven-advisor`, the plain-language entry point that inspects your repo and routes you.
- **Disciplined execution** — Linear issue implementation with git-worktree isolation, PR review with Greptile gating, team-wide release sync, and session management.
- **Quality & safety** — E2E test generation/execution, a test-suite previewer, security pentesting, MoSCoW + RICE prioritization, and a premortem on the aggregated remediation plan.
- **Secret stash** — cross-platform secret capture via OS-native GUI prompts (zenity / kdialog / osascript / Get-Credential), never touching the conversation log.
- 30 commands, 10 auto-activating skills, 2 specialized agents.

#### Install

```bash
claude plugin install make-no-mistakes@better-toolkits
```

#### License

BSL-1.1 — converts to Non-Profit OSL 3.0 five years after publication. `LICENSE` present.

### [atomic-design-toolkit](toolkits/atomic-design-toolkit/) `v1.3.1`

Atomic Design for Flutter and Vite — decompose features into atoms, molecules, organisms, templates, and pages.

#### What you get

- **Generate** production-ready component hierarchies for Flutter and Vite (React / Vue / Svelte / Solid / vanilla) following Atomic Design methodology.
- **Audit** your codebase for decomposable components plus Vite bundle health (10 signals: duplicate deps, legacy `public/` assets, mixed majors, vendorized libs, hashless assets, outdated deps, CI audit coverage, HMR, visual regression, dual lockfiles).
- **WCAG-audit** (v1.3) — WCAG 2.2 AA conformance (contrast, keyboard/focus, ARIA, target-size, forms) plus a design-quality / anti-AI-slop layer, scored across five dimensions 0-4 → /20 with P0-P3 severity and `file:line` + the exact WCAG criterion. Optional runtime pass via a browser MCP.
- **Tokens-consolidate** (v1.3) — extract design tokens from N repos, flag where they diverge (never merge silently), propose a canonical set, and materialize a shared `tokens.css` + `tokens.ts` + `tailwind-preset.js`.
- **Enforcement hooks** — V7 cure-presence checks (hooks, CI guards, ownership docs, agent rules) that measure future-drift exposure.
- **Migrate** — consume audit reports (from `/audit`, `/wcag-audit`, or `/tokens-consolidate`) to drive phased remediation, cross-referenced against 16+ design systems (Material 3, Cupertino, Carbon, Bootstrap 5, Tailwind + shadcn, Primer, Polaris, Spectrum, …).
- 5 commands, 2 auto-activating skills. Storybook and Widgetbook setup included.

#### Install

```bash
claude plugin install atomic-design-toolkit@better-toolkits
```

#### License

BSL-1.1 — converts to Non-Profit OSL 3.0 five years after publication. `LICENSE` present.

### [ux-research-toolkit](toolkits/ux-research-toolkit/) `v2.1.1`

Guided UX-research map creation for non-experts, based on NN/g methodology.

#### What you get

- **Five map types** — Experience Map, Customer Journey Map, Service Blueprint, Storyboard, and User Story Map.
- **JSON-first** with modular schemas and composable HTML components; an inline editor via the File System Access API.
- **Persona import** — pulls personas from SRD and business-model-toolkit maps.
- 6 skills (1 guided entry point + 5 map-type shortcuts), 2 agents (HTML renderer + persona builder).

#### Install

```bash
claude plugin install ux-research-toolkit@better-toolkits
```

#### License

BSL-1.1 — converts to Non-Profit OSL 3.0 five years after publication. `LICENSE` present.

### [business-model-toolkit](toolkits/business-model-toolkit/) `v2.2.1`

Interactive business-model brainstorming — guided dialogue covering the full startup lifecycle from problem validation through execution and investor pitch.

#### What you get

- **21 phases across 3 spaces** — Problem-Hypothesis, Solution-Validation, Execution-Acceleration.
- **Methodology** — combines Running Lean, Lean Canvas, and Founder Institute practice.
- **v2.2 additions** — a `brand-identity` skill (Brand Steering Wheel + Limbic Map emotional positioning + tone of voice + minimal guidelines) that deepens the branding phase and hands off to the landing page and pitch deck; plus an OKR + KPI-reporting operational layer in `execution-plan` (objectives + measurable key results with optional weighting, quarterly cadence, North Star + KPIs by stage).
- **v2.1 additions** — a customer-interview system, a product-vision audit (PIBER + IDCF gap analysis of a module against its strategic spike), and a pitch-script skill, plus a `linear-projects-setup` command.
- **Background research** — a market-research agent runs while you answer complementary questions.
- 9 auto-activating skills across the lifecycle, guided commands, and 1 background market-research agent.

#### Install

```bash
claude plugin install business-model-toolkit@better-toolkits
```

#### License

BSL-1.1 — converts to Non-Profit OSL 3.0 five years after publication. `LICENSE` present.

### [app-gtm-release-toolkit](toolkits/app-gtm-release-toolkit/) `v2.4.1`

Multi-platform app go-to-market and release — ship Flutter, Kotlin Multiplatform, .NET MAUI, Swift, and PWAs to Google Play, App Store, Microsoft Store, Snap Store, Flathub, and alternative channels.

#### What you get

- **Three-tier command architecture** — `/ship-advisor` (strategy) → per-framework `/ship-flutter`, `/ship-pwa`, `/ship-msstore`, `/ship-snap`, `/ship-flatpak`, `/ship-kmp`, `/ship-maui` (execution) → `/ship-everywhere` (mass publish).
- **CI/CD & distribution** — Codemagic and GitHub Actions, RevenueCat monetization, Shorebird code push, plus desktop code signing + notarization for Windows/macOS.
- **GTM layer** — the `gtm-fit` skill (SLIP framework, minimum viable segment, organic-presence system) so shipped apps also sell.
- 11 commands, 18 skills, 2 agents; pre-launch checklist based on Andrea Bizzotto's methodology.

#### Install

```bash
claude plugin install app-gtm-release@better-toolkits
```

> Note: the directory is `app-gtm-release-toolkit`, but the plugin installs as `app-gtm-release`.

#### License

BSL-1.1 — converts to Non-Profit OSL 3.0 five years after publication. `LICENSE` present.

### [aaarrr-flywheel-toolkit](toolkits/aaarrr-flywheel-toolkit/) `v0.3.1`

Growth-engineering toolkit — a complete funnel + flywheel from pricing to compounding growth.

#### What you get

- **Full growth pipeline** — pricing strategy → landing-page design → instrumentation (Meta Pixel + GA4 + PostHog + UTM) → AAARRR execution over the Meta Marketing API.
- **Funnel + flywheel** — Awareness / Acquisition / Activation / Revenue run as a linear funnel; Retention / Referral close the loop as a flywheel that feeds Acquisition back with lookalike audiences and real K-factor.
- **Unit economics + NPS** (v0.3) — a canonical unit-economics reference (CAC blended vs paid, gross-margin-based LTV, payback in months, healthy benchmarks by business model) wired into `/revenue --unit-economics`, and an NPS + feedback-loop reference (promoters/passives/detractors, capture→triage→close) wired into `/retain --nps` as the leading indicator of churn.
- **Landing layer** — `/landing-page` (design) and `/landing-instrument` (wire Pixel/GA4/PostHog/UTM/Conversions API), with a landing-page-design skill, a landing-instrumentation skill, CRO methodology, and B2B/B2C/B2B2C references.
- **Stage commands** — `/acquire`, `/activate`, `/revenue`, `/retain`, `/refer`, plus `/aaarrr-launch`, `/aaarrr-analyze`, and `/kill-funnel`; Meta Graph API skill for execution.
- Mantra: *fail fast, fail often, fail cheap, fail forward.*

#### Install

```bash
claude plugin install aaarrr-flywheel-toolkit@better-toolkits
```

#### License

BSL-1.1 — converts to Non-Profit OSL 3.0 five years after publication. `LICENSE` present.

### [fractional-cto-toolkit](toolkits/fractional-cto-toolkit/) `v1.4.0`

Operational toolkit for freelance and fractional CTOs — contracts, project-takeover SOPs, and a process-engineering pipeline for client onboarding, technical audits, and vendor evaluation.

#### What you get

- **Project takeovers** — the `project-takeover` and `takeover-assessment` skills for inheriting a codebase safely.
- **Contracts** — ready-to-adapt `contract-nda`, `contract-psa`, and `contract-retainer` skills.
- **Process-engineering pipeline** — `process-standardization` → `automation-triage` → `sop-authoring`: inventory and capture a team's processes, decide step by step what stays human vs. RPA vs. AI agent, and author a structured SOP (with a runnable executable form when steps are automatable).
- **Ops taxonomy** — `playbook-authoring` (when/why/judgment), `runbook-authoring` (execute-under-pressure steps), `sop-authoring` (recurring company process).
- Skills covering the fractional-CTO engagement lifecycle and operational process design.

#### Install

```bash
claude plugin install fractional-cto-toolkit@better-toolkits
```

#### License

BSL-1.1 — converts to Non-Profit OSL 3.0 five years after publication. `LICENSE` present.

### [instructional-design-toolkit](toolkits/instructional-design-toolkit/) `v1.2.1`

Design cmi5-compliant courses and 1-on-1 session plans.

#### What you get

- **Course design formula** — CONTEXT → CONCEPT → BUILD → SHIP → REFLECT, with Builder's Bloom's progression, Ship-First Design, and Kirkpatrick L1–L4 evaluation.
- **Outputs** — cmi5-ready JSON, a dense Markdown syllabus, interactive HTML visualization (Bloom's + ship milestones), a Marp deck per lesson, and Tally/Typeform feedback embeds.
- **1-on-1 modes** — coaching, mentoring, and tutoring session shortcuts (Irby 2018 distinction).
- **Persona import** — from SRD, business-model-toolkit, and ux-research-toolkit maps.
- 12 skills, 7 agents (context detection, profile, session-type, visualizer, slides, cmi5 validator, changelog).

#### Install

```bash
claude plugin install instructional-design-toolkit@better-toolkits
```

#### License

BSL-1.1 — converts to Non-Profit OSL 3.0 five years after publication. `LICENSE` present.

### [launchpad-toolkit](toolkits/launchpad-toolkit/) `v0.6.1`

Founder-operations lab — a methodology prototype laboratory for the ChimeraNext Launchpad pillar.

#### What you get

- **Founder workflows** — `startup-intake`, `cap-table-builder`, `cofounder-matching`, `investor-matching`, `demo-day-prep`, `stage-tracker`, and `founder-documents`.
- **Financial model** — a `financial-model` skill builds a 5-year projection (Setup → Assumptions → Calculations → Statements → charts) with SaaS/DTC/Marketplace/Services/Fintech presets, sanity-check benchmarks (gross margin, burn multiple, Rule of 40, CAC payback, runway), and CSV-ready output that feeds the cap table's raise ask and the demo-day deck.
- **Live-data agent** — a `chimeranext-api-consumer` agent enriches skills with live API data when endpoints exist and degrades gracefully (`SPEC_GAP`) when they don't.
- **Dual-purpose** — external CLI for founders + internal validation lab that productizes patterns via the `feature-to-spike` loop.

#### Install

```bash
claude plugin install launchpad-toolkit@better-toolkits
```

#### License

BSL-1.1 — converts to Non-Profit OSL 3.0 five years after publication. `LICENSE` present.

### [venture-studio-toolkit](toolkits/venture-studio-toolkit/) `v1.2.1`

Macro portfolio management for venture studios and serial founders. Spanish-first; bilingual output framework documented for v1.3+.

#### What you get

- **LATAM corporate structures** — Cayman Sandwich, Delaware Tostada, Skip-CR, with a structure-decision skill and evolution roadmap.
- **Services Hub** — MSA templates, shared-services ledger, and sweat-equity agreements.
- **Studio frameworks** — govclab thesis / focus / secret sauce, accelerator matching, and Three Horizons portfolio allocation with explore-exploit and liability-contagion analysis.
- 20+ skills across structure, funding, and portfolio governance.

#### Install

```bash
claude plugin install venture-studio-toolkit@better-toolkits
```

#### License

BSL-1.1 — converts to Non-Profit OSL 3.0 five years after publication. `LICENSE` present.

## MCP servers in this monorepo

The monorepo ships its own MCP servers (under `toolkits/*/mcp/`), each **stateless** per the
vitemcp pattern (protocol revision 2024-11-05 / 2026-07-28, no `Mcp-Session-Id`):

| Server | Toolkit | Transport | Protocol | What it exposes |
| --- | --- | --- | --- | --- |
| `notion-multi-workspace` | `shared/mcp/notion-multi-workspace` | stdio (Node) | stateless vitemcp | `fetch_tree`, `query_database` — recursive Notion crawl with verbatim bookmark URLs |
| `ads-multi-network` | `media-buyer-toolkit/mcp/ads-multi-network` | stdio (Node/tsx) | stateless vitemcp | 20 paid-media operations (Meta/TikTok/LinkedIn/Google/YouTube/Spotify) with guardrails |
| `docs-to-glb` | `shared/mcp/docs-to-glb` | stdio (Rust) | stateless vitemcp | 3D model / rv-ODT operations scaffold |

Consumer-registered MCP servers (e.g. `context7`, `slack`, `linear-project`, `stitch`,
`notion`, `dart`, `chrome-devtools-mcp`) live in the consumer's `opencode.json` / global
config, not in this monorepo. See [`opencode.json`](opencode.json) for the monorepo's own
registered servers.

## Repository layout

```text
.claude-plugin/
  marketplace.json    # sole Claude Code marketplace (one entry per toolkit)
toolkits/<name>/
  .claude-plugin/plugin.json   # per-toolkit plugin identity + version
apps/web/             # Landing + /doctrine (toolkits.chimeranext.dev via GitHub Pages)
docs/                 # Monorepo contracts (multi-harness-ssot.md, buildwithclaude-marketplace.md, …)
```

## Why one monorepo?

These toolkits started life as ten separate repositories. Consolidating them into a
single marketplace means:

- **One install surface.** `claude plugin marketplace add chimeranext/better-toolkits`
  is the single door — no hunting for ten repo URLs.
- **Preserved history.** Each toolkit is imported with `git subtree`, so its full
  commit history survives (`git log toolkits/<name>/`).
- **Independent licensing and versioning.** Every toolkit keeps its own `LICENSE`
  and its own version in `plugin.json`; the root
  [`.claude-plugin/marketplace.json`](.claude-plugin/marketplace.json) lists those
  versions for install. Agent rules for keeping them in sync: [`AGENTS.md`](AGENTS.md).
- **Change log for monorepo-level work:** [`CHANGELOG.md`](CHANGELOG.md).

## History

This monorepo consolidates ten previously-separate repositories with their **full git
history preserved** via `git subtree add`. All ten toolkits are live in
[`marketplace.json`](.claude-plugin/marketplace.json); `atomic-design-toolkit` and
`make-no-mistakes-toolkit` were the last two imported, after their histories were
reconciled. The curation is maintained by ChimeraNext under copyright of
Luis Andres Pena Castillo — see [NOTICE](NOTICE) and [CONTRIBUTING.md](CONTRIBUTING.md).

## Legal Disclaimer & Terms of Use

This monorepo and the curated toolkits contained herein are distributed strictly as **source-available software** for developer lifecycle optimization, architectural auditing, and startup validation purposes under the Business Source License 1.1 (BSL-1.1).

- **No Commercial Warranty:** The software is provided on an "AS IS" basis, without warranty of any kind, express or implied. The author and contributors express no warranties regarding the software's fitness for production deployment or its financial/operational outcomes.
- **Limitation of Liability:** In no event shall the author (Luis Andres Pena Castillo), ChimeraNext, or any associated entity be liable for any direct, indirect, incidental, special, exemplary, or consequential damages (including, but not limited to, procurement of substitute goods or services; loss of use, data, or profits; or business interruption) however caused and on any theory of liability, whether in contract, strict liability, or tort arising in any way out of the use of this software.
- **Production Restriction:** Startups and independent developers are solely responsible for ensuring their use of these toolkits complies with the non-production limitations enforced by the BSL-1.1 license until the respective Change Date of each package converts the work into open-source.

Binding license text: root [LICENSE](LICENSE), per-toolkit `toolkits/*/LICENSE`, and [NOTICE](NOTICE). Contribution and consulting norms: [CONTRIBUTING.md](CONTRIBUTING.md). Contract template for Pre-existing IP: [docs/legal/pre-existing-ip-clause.md](docs/legal/pre-existing-ip-clause.md).
