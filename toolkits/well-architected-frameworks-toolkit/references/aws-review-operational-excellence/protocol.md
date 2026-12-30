# aws-review-operational-excellence — protocol (stub)

Status: stub scaffold. Fill this protocol from the sources below before treating it as a procedure.

## Scope (to fill)

- Provider: AWS
- Pillar: Operational Excellence (AWS Well-Architected Framework)
- Boundary: read-only assessment. No workload mutation.

## Procedure outline (to fill)

1. Load the AWS Operational Excellence pillar guidance and design principles.
2. Discover the workload pieces that touch this pillar (IaC, config, resource inventory, read-only).
3. Map each design choice to the official pillar questions. Record evidence paths per answer.
4. Classify each gap by risk (HIGH, MEDIUM, LOW) with the evidence that proves it.
5. Write findings with remediation pointers to the official guidance. Mutate nothing.
6. For cost findings, hand inputs to the estimate and analyze skills.

## Fill sources

- AWS Operational Excellence pillar guidance: https://docs.aws.amazon.com/wellarchitected/latest/userguide/well-architected.html
- AWS agent-toolkit-for-aws `aws-well-architected-review` (Apache-2.0) — pattern reference only
- AWS agent-toolkit-for-aws `aws-billing-and-cost-management` and `estimating-aws-workload-costs` — pattern reference only

## Guardrails

- Read-only by default. Issue creation and any mutation need explicit approval.
- Evidence per claim: command, output excerpt, and source path or API response.
- Reference repos are pattern sources only. Protocol text here stays original.
