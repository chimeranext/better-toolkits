# Evidence — WAF scaffold generation

## Generated

- Toolkit: `toolkits/well-architected-frameworks-toolkit/` (51 files).
- Skills: 24 (1 orchestrator + 17 pillar reviews + 6 cost data skills).
- Every skill: canonical SSS shim (`skills/<name>/SKILL.md`, title plus
  one pointer paragraph) and stub protocol
  (`references/<name>/protocol.md`) with scope, procedure outline,
  fill sources, and guardrails.
- Generator: deterministic Python script kept outside the repo.
  Frontmatter descriptions carry EN/ES triggers per skill kind.

## Taxonomy

| Group | Skills |
| --- | --- |
| Orchestrator | `well-architected-assessment` |
| Azure reviews | `azure-review-{reliability,security,cost-optimization,operational-excellence,performance-efficiency}` |
| AWS reviews | `aws-review-{operational-excellence,security,reliability,performance-efficiency,cost-optimization,sustainability}` |
| Google reviews | `google-review-{operational-excellence,security,reliability,performance-optimization,cost-optimization,sustainability}` |
| Cost data | `<provider>-estimate-costs`, `<provider>-analyze-costs` ×3 |

## Verification (exact commands, exit codes)

- `validate-skills.py toolkits/well-architected-frameworks-toolkit/skills`
  → exit 0, "OK: 24 skills validated".
- `check-sss-shims.py` → exit 0, "537 skills, 0 new, 0 baselined".
  New toolkit entries in baseline: 0. Bodies were canonical from day one.
- `check-skills-catalog.py` → exit 0, "skills catalog OK (25 units)".
- `marketplace_versioning.py sync` → exit 0, no drift beyond the new
  marketplace and web catalog entries (34 insertions total).
- JSON parse: plugin, package, marketplace, and web catalog all valid.

## Sources used (pattern references, original protocol text)

- Azure Well-Architected Framework pillars (Learn).
- AWS Well-Architected Framework user guide (6 pillars).
- Google Cloud Architecture Framework (official skills pillar set).
- AWS agent-toolkit-for-aws (Apache-2.0): well-architected review,
  billing and cost management, estimating workload costs.
- Google skills (official): `google-cloud-waf-*` pillar set.
- Microsoft azure-skills (official): `azure-cost` plugin
  (estimation, analysis, governance, optimization).
- Community patterns: awesome-copilot well-architected reviews,
  vanguard-frontier-agentic WAF pillar reviews.

## Uncertainties and boundaries

- Protocols are stubs. Procedure outlines name the official sources to
  fill from. No protocol body was copied from reference repos.
- Oracle Well-Architected is not scaffolded. Its assessment naming
  informed the orchestrator rename only. Adding an Oracle pillar set
  later is a follow-up decision.
- Service-specific skills (AKS, GKE, App Service cost and readiness)
  stay with service toolkits. This scaffold covers frameworks.
- Cost protocols carry the frontier rule: estimation needs observed
  service, region, SKU or size, and instance count. Actuals need
  billing-account access. Missing inputs stay NOT VERIFIABLE.

## Addendum — CNCF domains inside the toolkit

- 25 `cncf-study-<cert>-<domain>` skills generated from the hub taxonomy
  (CKA 5, CKAD 5, OTCA 4, CGOA 5, KCA 6) with weights and official
  curriculum sources per protocol.
- CAPA and LFCS stay out of scope (Linux Foundation catalog).
- Validation re-run: validate-skills 49 OK, SSS gate 562 skills 0,
  catalog 25 units OK, marketplace sync clean.
