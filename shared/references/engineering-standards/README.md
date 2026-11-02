# Engineering standards — index (19 practices + OST)

> SSOT at monorepo level: `shared/references/engineering-standards/`.
> Do not duplicate these files inside toolkits — reference them by monorepo-relative
> path `shared/references/engineering-standards/<file>`.

Portable baseline for any client startup. **Not a greenfield framework** — names and
enforces conventions already in industry use.

| Sigla | Name | Scope | SSOT |
| --- | --- | --- | --- |
| **1. DSMS** | Domain-Sliced Module Structure | Where files live | [dsms-ifs-cps.md](dsms-ifs-cps.md) §1 |
| **2. IFS** | Intra-File Structure | How one file reads top-to-bottom | [dsms-ifs-cps.md](dsms-ifs-cps.md) §2 |
| **3. CPS** | Categorized Public Surface | How public barrels export | [dsms-ifs-cps.md](dsms-ifs-cps.md) §3 |
| **4. PRDS** | Pull Request Description Standards | PR body + reviewable size | [prds.md](prds.md) |
| **5. BrS** | Branching Strategy | Branches, naming, protection | [branching-strategy.md](branching-strategy.md) |
| **6. WTD** | Worktree Discipline | Worktrees are transient and never committed. Parity (1 issue = 1 worktree = 1 PR) is an association policy, not persistence. | [worktree-discipline.md](worktree-discipline.md) |
| **7. GGT** | GitFlow + Trunk-based | Hybrid model: feature→`develop` rebase. `develop`→`main` merge commit. Auditable setup + repo-initial-setup step | [gitflow-trunk.md](gitflow-trunk.md) |
| **8. QT4L** | QA Traceability (four layers) | Req → automated test → manual QA → HITL | [qa-traceability-four-layers.md](qa-traceability-four-layers.md) |
| **9. AFIF** | Anti-Fragility via Fault Injection | Harden every layer by injecting faults (mutation, formal self-test, chaos, gate negatives). "Never seen fail" is not a pass. | [anti-fragility-fault-injection.md](anti-fragility-fault-injection.md) |
| **10. OST** | OpenSpec store PR traceability | Tracker → change folder → one store PR → one merge | [openspec-store-pr-traceability.md](openspec-store-pr-traceability.md) |
| **11. CHH** | Checksum Hygiene | Setup scripts pin the VERSION and verify release assets against the release's own checksum manifest — never hardcoded sha256 constants | [checksum-hygiene.md](checksum-hygiene.md) |
| **12. SemVer** | Semantic Versioning policy | Version source = plugin.json. The generator derives marketplace.json from it. The merge queue enforces a monotonic bump vs the default branch (rebase + re-bump). | [semver.md](semver.md) |
| **13. MPH** | Main Protections & HITL Merge Guard | Default branch ruleset (only named team bypass) + org-wide 2FA + pre-tool-use guard that requires interactive human approval for any bypass/admin merge. Fail-closed. | [main-protections-hitl.md](main-protections-hitl.md) |
| **14. BGI** | Build-Artifact Gitignore | Every repo vendors the ignore patterns from `vendored-gitignore.toml` (venv, node_modules, target, build, caches). Promotes the symlink build-artifact policy | [build-artifacts-gitignore.md](build-artifacts-gitignore.md) |
| **15. ODT** | Ops Documentation Taxonomy | Classify every ops doc as Playbook vs Runbook vs SOP. Never mix. Route via /document-this | [ops-documentation-taxonomy.md](ops-documentation-taxonomy.md) |
| **16. NSQ** | No-Squash Merge | Every repo sets `allow_squash_merge: false`. Merge and rebase stay allowed. Rulesets exclude squash. The local guard blocks `--squash`. | [no-squash-merge.md](no-squash-merge.md) |
| **17. TFM** | Formal Model TLA+ | Standardized TLA+/TLC modeling and validation recipe | [formal-model-tla.md](formal-model-tla.md) |
| **18. REL** | Release Cut | One consolidated `develop`→`main` PR. CTO owns the QA audit (QT4L). A second human reviewer is the sole PROD gate. Hotfixes only via `hotfix/*`. | [release-cut.md](release-cut.md) |
| **19. LTGT** | Local Truth is not Ground Truth | A CWD shows one worktree's branch. Ground truth is the repo: `git rev-parse --git-common-dir`, `git worktree list`, `git ls-files`, with hidden paths included. Never conclude absence from a CWD-only scan. | [local-vs-ground-truth.md](local-vs-ground-truth.md) |
| **20. FFF** | Feature Flag Families | Two-level model: families (Release, Experimentation, Ops, Access, Decommissioning, Security vendorization) each with an internal taxonomy of subtypes. Interfaces with REL/MPH/GGT/DDD. | [feature-flag-families.md](feature-flag-families.md) |
| **21. Jidoka** | Stop-on-Anomaly | Stop on any anomaly; record the owning boundary and a root-cause hypothesis before continuing. Never "see if the rest works" after a failure. | [jidoka.md](jidoka.md) |
| **22. StS** | Stderr/Stream Standards | Never send a stream to null; fold stderr into the same sink (`> out.log 2>&1` or `2>&1 | tee run.log`); `2> file` forbidden. | [stderr-stream-standards.md](stderr-stream-standards.md) |
| **23. CLG** | Commit Logic Groups | Commit intermediate work in semantic groups; each commit is self-contained and reviewable. | [commit-logic-groups.md](commit-logic-groups.md) |
| **24. CvC** | Conventional Commits | Commit message format `type(scope): description`; machine-readable history and changelog generation. | [conventional-commits.md](conventional-commits.md) |
| **25. PCH** | Pre-Commit Hooks | Vendored canonical pre-commit config + shared Mermaid validator; hooks enforced repo-wide. | [pre-commit-hooks.md](pre-commit-hooks.md) |
| **26. CCC** | Code Comment Convention | Meaningful non-obvious comments; no redundant "how" comments. | [code-comment-convention.md](code-comment-convention.md) |
| **27. CLH** | Copyright/License Header | Headers per repo LICENSE.md; not a global rule. | [copyright-license-header.md](copyright-license-header.md) |
| **28. RDP** | Repository Drift Prevention | Single source of truth per artifact; detect and prevent drift across repos/config. | [repository-drift-prevention.md](repository-drift-prevention.md) |
| **29. DDD** | Domain-Driven Design | Bounded contexts, ubiquitous language, aggregates; design guided by the domain. | [domain-driven-design.md](domain-driven-design.md) |
| **30. CIS** | CI Security & Standards | Standardized CI security gates (CodeQL/Trivy/SAST), vendorized templates, traceable evidence. | [ci-security-standards.md](ci-security-standards.md) |
| **31. no-deprecated-agent-shims** | No deprecated agent shims | Renames are clean-cut: update references and delete the old path; no "MOVED (shim)" or exec wrappers. | [no-deprecated-agent-shims.md](no-deprecated-agent-shims.md) |
| **32. codeowners-replication** | CODEOWNERS replication | Org admin App workflow replicates CODEOWNERS; single source, no drift. | [codeowners-replication-workflow.md](codeowners-replication-workflow.md) |

The **clean code quartet** is DSMS + IFS + CPS + PRDS. BrS + WTD govern branching
and worktree hygiene. QT4L and **OST** (when the client uses an OpenSpec store)
complete QA traceability and spec promotion discipline.

**Adoption order** (flowchart TD):

```mermaid
flowchart TD
    S0[DSMS — Domain-Sliced Module Structure]
    S1[IFS — Intra-File Structure]
    S2[CPS — Categorized Public Surface]
    S3[PRDS — PR Description Standards]
    S4[BrS — Branching Strategy]
    S5[WTD — Worktree Discipline]
    S6[GGT — GitFlow + Trunk-based]
    S7[QT4L — QA Traceability, four layers]
    S8[AFIF — Anti-Fragility via Fault Injection]
    S9[OST — OpenSpec store PR traceability]
    S10[CHH — Checksum Hygiene]
    S11[SemVer — Semantic Versioning policy]
    S12[MPH — Main Protections & HITL]
    S13[BGI — Build-Artifact Gitignore]
    S14[ODT — Ops Documentation Taxonomy]
    S15[NSQ — No-Squash Merge]
    S16[TFM — Formal Model TLA+]
    S17[REL — Release Cut]
    S18[LTGT — Local Truth is not Ground Truth]
    S0 --> S1 --> S2
    S2 --> S3
    S2 --> S4
    S3 --> S5
    S4 --> S5
    S5 --> S6
    S6 --> S7
    S7 --> S8
    S8 --> S9
    S9 --> S10
    S10 --> S11
    S11 --> S12
    S12 --> S13
    S13 --> S14
    S14 --> S15
    S15 --> S16
    S16 --> S17
    S17 --> S18
```

**Day-to-day priority:** IFS, PRDS, and QT4L (reading rhythm, review rhythm, req→test trace).

## Adoption policy

- **Incremental only** — apply when adding or materially editing code in that area. No mass legacy refactors for compliance.
- **Satellite repos** — client `AGENTS.md` links here. Do not duplicate full text in apps/packages.
- **Not a refactor license** — standards adoption does not authorize out-of-scope folder moves or barrel rewrites.

## Commands

| Command | Purpose |
| --- | --- |
| `/clean-code-standards-setup` | Scaffold pointers + PR template + QT4L stub in a client repo |
| `/clean-code-standards-audit` | Measure adoption. Audit open PRs when `--prs`. |

Protocol SSOT: `references/clean-code-standards-setup/protocol.md`, `references/clean-code-standards-audit/protocol.md`.

## Quick reference

| Question | Practice |
| --- | --- |
| Feature folder or `shared/`? | DSMS |
| imports → types → main → helpers? | IFS |
| Banner on sections? | IFS (file) / CPS (barrel) |
| Public barrel export? | CPS |
| PR description and size? | PRDS |
| Branch naming and protection? | BrS |
| Worktree hygiene / parity? | WTD |
| Scenario → verification in tasks? | QT4L |
| One OpenSpec folder per store PR? | OST |
| Hardcoded sha256 in a setup script? | CHH |
| How do I bump a plugin version? | SemVer (monotonic vs main, merge queue) |
| How do I protect `main` even from founders? | MPH (ruleset + 2FA + pre-tool-use fail-closed guard) |
| Which `.gitignore` patterns must I vendor? | BGI (catalog `vendored-gitignore.toml`) |
| Is it a playbook or a runbook? | ODT (taxonomy. Never mix) |
| How do I integrate features and releases? | GGT (feature→develop rebase. develop→main merge commit) |
| How do I cut a release (PROD)? | REL (one develop→main PR. CTO QA audit. second human reviewer = sole gate) |
| Where do I search for the truth? | LTGT (git common-dir + all worktrees + hidden paths. Never CWD-only) |
| How do I verify the order formally? | TFM (TLA+/TLC recipe) |

## Provenance

Generalized from production SaaS platform process docs (multi-repo OpenSpec,
agent handoffs, and store PR traceability): `code-organization-standards`,
`pull-request-description-and-scope`, `branching-strategy`,
`qa-traceability-four-layers`. Client-specific assignees, tracker IDs, product
names, and repo URLs belong in the client repo's `AGENTS.md`, not in this SSOT.
