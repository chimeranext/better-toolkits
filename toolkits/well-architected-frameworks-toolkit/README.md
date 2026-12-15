# well-architected-frameworks-toolkit

Status: **stub scaffold** — structure and protocol stubs only. Fill each
protocol from its listed official sources before use.

Assesses cloud workloads against the official Well-Architected Frameworks
of Azure, AWS, and Google Cloud. One cross-provider assessment
orchestrator, one review skill per pillar per provider, and per-provider
cost data skills (estimate from retail pricing APIs, analyze from
billing actuals).

## Taxonomy (24 skills)

| Provider | Pillar | Skill |
| --- | --- | --- |
| Azure | Reliability | `azure-review-reliability` |
| Azure | Security | `azure-review-security` |
| Azure | Cost Optimization | `azure-review-cost-optimization` |
| Azure | Operational Excellence | `azure-review-operational-excellence` |
| Azure | Performance Efficiency | `azure-review-performance-efficiency` |
| AWS | Operational Excellence | `aws-review-operational-excellence` |
| AWS | Security | `aws-review-security` |
| AWS | Reliability | `aws-review-reliability` |
| AWS | Performance Efficiency | `aws-review-performance-efficiency` |
| AWS | Cost Optimization | `aws-review-cost-optimization` |
| AWS | Sustainability | `aws-review-sustainability` |
| Google Cloud | Operational Excellence | `google-review-operational-excellence` |
| Google Cloud | Security | `google-review-security` |
| Google Cloud | Reliability | `google-review-reliability` |
| Google Cloud | Performance Optimization | `google-review-performance-optimization` |
| Google Cloud | Cost Optimization | `google-review-cost-optimization` |
| Google Cloud | Sustainability | `google-review-sustainability` |

Entry point: `well-architected-assessment`. Cost data verbs per provider:
`<provider>-estimate-costs` and `<provider>-analyze-costs`.

## Cost frontier rule

Estimation needs service, region, SKU or size, and instance count.
Retail APIs answer per-unit prices only. Unknown inputs stay labeled
assumptions. Actual spend needs billing-account access (Cost
Management, CUR/Cost Explorer, billing export). Without it, actuals
stay NOT VERIFIABLE.

## Boundaries

- `architecture-evaluation-ieee42030` (fractional-cto) evaluates
  architecture documentation against ISO 42030. This toolkit assesses
  workloads against provider frameworks.
- Service-specific readiness and cost skills (AKS, GKE, App Service)
  belong to service toolkits, not here.
- Reference repos (AWS agent-toolkit-for-aws, Google skills,
  Microsoft azure-skills, awesome-copilot, vanguard-frontier-agentic)
  are pattern sources only. Protocol text here is original.

## How to fill a stub

1. Open `references/<name>/protocol.md` and read every fill source.
2. Replace the procedure outline with the full procedure.
3. Keep the SKILL.md body canonical (title plus one pointer paragraph).
4. Validate with `validate-skills.py` and `check-sss-shims.py`.
