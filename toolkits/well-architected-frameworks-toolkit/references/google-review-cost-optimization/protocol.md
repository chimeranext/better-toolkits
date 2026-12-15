# google-review-cost-optimization — protocol (stub)

Status: stub scaffold. Fill this protocol from the sources below before treating it as a procedure.

## Scope (to fill)

- Provider: Google Cloud
- Pillar: Cost Optimization (Google Cloud Architecture Framework)
- Boundary: read-only assessment. No workload mutation.

## Procedure outline (to fill)

1. Load the Google Cloud Cost Optimization pillar guidance and design principles.
2. Discover the workload pieces that touch this pillar (IaC, config, resource inventory, read-only).
3. Map each design choice to the official pillar questions. Record evidence paths per answer.
4. Classify each gap by risk (HIGH, MEDIUM, LOW) with the evidence that proves it.
5. Write findings with remediation pointers to the official guidance. Mutate nothing.
6. For cost findings, hand inputs to the estimate and analyze skills.

## Fill sources

- Google Cloud Cost Optimization pillar guidance: https://docs.cloud.google.com/architecture/framework
- Google skills `google-cloud-waf-*` pillar set (Apache-2.0) — pattern reference only
- Google skills `gke-cost-analysis` and `cloud-logging-finops` — pattern reference only

## CLI evidence (actuals)

Actuals evidence for this pillar comes from the per-provider analyze
skill's vendored audit script (see references for
`google-analyze-costs`). Run it read-only first; cite its output per
finding. The cross-provider orchestrator is
`well-architected-assessment` references
`scripts/run-cost-audit.sh`.

## Guardrails

- Read-only by default. Issue creation and any mutation need explicit approval.
- Evidence per claim: command, output excerpt, and source path or API response.
- Reference repos are pattern sources only. Protocol text here stays original.
