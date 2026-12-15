# Design — well-architected-frameworks-toolkit

## Naming and taxonomy

Pattern: `<provider>-<verb>-<slug>`, plus one provider-agnostic entry.

| Group | Skills |
| --- | --- |
| Orchestrator | `well-architected-assessment` |
| Azure pillar reviews | `azure-review-{reliability,security,cost-optimization,operational-excellence,performance-efficiency}` |
| Azure cost data | `azure-estimate-costs`, `azure-analyze-costs` |
| AWS pillar reviews | `aws-review-{operational-excellence,security,reliability,performance-efficiency,cost-optimization,sustainability}` |
| AWS cost data | `aws-estimate-costs`, `aws-analyze-costs` |
| Google pillar reviews | `google-review-{operational-excellence,security,reliability,performance-optimization,cost-optimization,sustainability}` |
| Google cost data | `google-estimate-costs`, `google-analyze-costs` |
| CNCF domains | `cncf-study-<cert>-<domain>` ×25 (CKA 5, CKAD 5, OTCA 4, CGOA 5, KCA 6) |

Verbs: `review` (pillar assessment), `estimate` (retail price lookup),
`analyze` (actual spend). Names stay ≤64 chars with no `--`.

## Anatomy (SSS)

- `skills/<name>/SKILL.md` — slim shim: frontmatter (name, version,
  description with triggers) plus canonical title and one pointer
  paragraph to the protocol. Body shape passes `check-sss-shims.py`
  with zero baseline entries for this toolkit.
- `references/<name>/protocol.md` — stub protocol: scope, procedure
  outline, fill sources (official framework docs and pricing APIs),
  guardrails. Content fills in later changes.
- `.claude-plugin/plugin.json` + `package.json` (version mirrored,
  skills array sorted) + `README.md` with the taxonomy matrix.

## Cost frontier rule

Every cost protocol states the observable frontier explicitly:

- Estimation needs service, region, SKU or size, and instance count.
  Retail APIs answer per-unit prices. Unknown inputs stay labeled
  as assumptions. Missing inputs make the verdict NOT VERIFIABLE.
- Actuals need billing-account read access (Cost Management, CUR,
  billing export). Without it, actual spend stays NOT VERIFIABLE.

## Boundaries

- `architecture-evaluation-ieee42030` (fractional-cto) evaluates
  architecture descriptions against ISO 42030. This toolkit assesses
  workloads against provider frameworks with provider APIs.
- Service-specific readiness and cost skills (AKS, GKE, App Service)
  belong to service toolkits, not here.
- Reference repos (AWS agent-toolkit-for-aws, Google skills,
  Microsoft azure-skills, awesome-copilot, vanguard-frontier-agentic)
  are pattern sources only. Protocol text here is original.
