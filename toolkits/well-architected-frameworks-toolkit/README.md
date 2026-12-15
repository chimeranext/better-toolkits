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

## CNCF certifications (inside this toolkit)

Domain study skills mapped from the official CNCF exam domains and weights.

| Certification | Domain (weight) | Skill |
| --- | --- | --- |
| CKA `25%` | Cluster Architecture, Installation & Configuration | `cncf-study-cka-cluster-architecture` |
| CKA `15%` | Workloads & Scheduling | `cncf-study-cka-workloads-and-scheduling` |
| CKA `20%` | Services & Networking | `cncf-study-cka-services-and-networking` |
| CKA `10%` | Storage | `cncf-study-cka-storage` |
| CKA `30%` | Troubleshooting | `cncf-study-cka-troubleshooting` |
| CKAD `20%` | Application Design and Build | `cncf-study-ckad-application-design-and-build` |
| CKAD `20%` | Application Deployment | `cncf-study-ckad-application-deployment` |
| CKAD `15%` | Application Observability and Maintenance | `cncf-study-ckad-application-observability-and-maintenance` |
| CKAD `25%` | Application Environment, Configuration and Security | `cncf-study-ckad-application-observability-and-maintenance` |
| CKAD `20%` | Services and Networking | `cncf-study-ckad-services-and-networking` |
| OTCA `18%` | Fundamentals of Observability | `cncf-study-otca-fundamentals-observability` |
| OTCA `46%` | The OpenTelemetry API and SDK | `cncf-study-otca-opentelemetry-api-sdk` |
| OTCA `26%` | The OpenTelemetry Collector | `cncf-study-otca-opentelemetry-collector` |
| OTCA `10%` | Maintaining and Debugging Observability Pipelines | `cncf-study-otca-observability-pipelines-maintenance` |
| CGOA `20%` | GitOps Terminology | `cncf-study-cgoa-gitops-terminology` |
| CGOA `30%` | GitOps Principles | `cncf-study-cgoa-gitops-principles` |
| CGOA `16%` | Related Practices | `cncf-study-cgoa-related-practices` |
| CGOA `20%` | GitOps Patterns | `cncf-study-cgoa-gitops-patterns` |
| CGOA `14%` | Tooling | `cncf-study-cgoa-tooling` |
| KCA `18%` | Fundamentals of Kyverno | `cncf-study-kca-fundamentals-of-kyverno` |
| KCA `18%` | Installation, Configuration, and Upgrades | `cncf-study-kca-installation-configuration-upgrades` |
| KCA `12%` | Kyverno CLI | `cncf-study-kca-kyverno-cli` |
| KCA `10%` | Applying Policies | `cncf-study-kca-applying-policies` |
| KCA `32%` | Writing Policies | `cncf-study-kca-writing-policies` |
| KCA `10%` | Policy Management | `cncf-study-kca-policy-management` |

CAPA and LFCS stay out of scope here. They belong to the Linux Foundation catalog.
Study guidance uses official curriculum sources only. No exam dumps.
