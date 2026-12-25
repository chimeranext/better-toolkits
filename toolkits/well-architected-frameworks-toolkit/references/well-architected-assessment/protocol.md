# well-architected-assessment — protocol (stub)

Status: stub scaffold. Fill this protocol from the sources below before treating it as a procedure.

## Scope (to fill)

- Provider: cross-provider (Azure, AWS, Google Cloud)
- Pillar: all pillars via per-provider review skills
- Boundary: read-only assessment. No workload mutation.

## Procedure outline (to fill)

1. Identify the provider(s) and workload scope from IaC and repo config (read-only).
2. Select the framework(s) and pillar review skills to run. Record the choice.
3. Discover the workload: IaC files, runtime config, and resource inventory via read-only provider CLI calls.
4. Run each pillar review skill. Collect findings with evidence paths.
5. For cost findings, run the estimate and analyze skills and label the frontier per input.
6. Classify consolidated risk per finding (HIGH, MEDIUM, LOW) with evidence.
7. Write the assessment report. Create issues only with explicit user approval.

## Multi-cloud cost audit orchestrator

`scripts/run-cost-audit.sh` (this folder) runs the three vendored
per-provider analyze scripts and merges one Markdown report
(`cost-audit-report-<date>.md` in the chosen output dir). Usage:
`bash scripts/run-cost-audit.sh [OUTPUT_DIR] [GCP_PROJECT_ID]`.
The GCP project is explicit (argument or `GCP_PROJECT`); without it
the GCP section records a skip instead of assuming the `gcloud`
config default. Each provider script also runs standalone.

## Fill sources

- Azure Well-Architected Framework: https://learn.microsoft.com/en-us/azure/well-architected
- AWS Well-Architected Framework: https://docs.aws.amazon.com/wellarchitected/latest/userguide/well-architected.html
- Google Cloud Architecture Framework: https://docs.cloud.google.com/architecture/framework
- AWS agent-toolkit-for-aws (official, Apache-2.0) — pattern reference only
- Google skills (official) `google-cloud-waf-*` set — pattern reference only
- Microsoft azure-skills (official) `azure-cost` plugin — pattern reference only
- Community pattern references: awesome-copilot well-architected reviews, vanguard-frontier-agentic WAF pillar reviews

## Guardrails

- Read-only by default. Issue creation and any mutation need explicit approval.
- Evidence per claim: command, output excerpt, and source path or API response.
- Reference repos are pattern sources only. Protocol text here stays original.
