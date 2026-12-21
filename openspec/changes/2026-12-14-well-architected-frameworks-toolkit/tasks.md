# Tasks — well-architected-frameworks-toolkit

## Controller

- [x] Create worktree from `origin/dev` (post #219, `67e62714`).
- [x] Write this change (proposal, design, specs, tasks).
- [x] Generate the 24-skill scaffold (deterministic script, SSS bodies).
- [x] Register the plugin (marketplace + web catalog).
- [x] Validate: `validate-skills.py`, `check-sss-shims.py`,
  `check-skills-catalog.py`, marketplace sync. Record in evidence.
- [ ] Commits (CLG) + push + PR to `dev`. Merge only with explicit HITL OK.

## Runbook vendoring (personal-runbooks-portfolio, 2026-05-20)

- [x] Vendor adapted `aws-cost-audit.sh` under aws-analyze-costs (explicit profile, auth preflight, stderr preserved)
- [x] Vendor adapted `azure-cost-audit.sh` under azure-analyze-costs (explicit subscription, auth preflight)
- [x] Vendor adapted `gcp-cost-audit.sh` under google-analyze-costs (required explicit project on every call)
- [x] Vendor orchestrator `run-cost-audit.sh` under well-architected-assessment (relative script resolution, explicit GCP project)
- [x] Fill aws/azure/google analyze protocols with script procedures; add Workspace pooled-quota section to google-analyze-costs; point review-cost-optimization protocols at analyze evidence; add spec requirement
- [x] Validate scripts (`bash -n`, shellcheck when present) and skills validators; commit (CLG) + push to this branch (PR #220)
