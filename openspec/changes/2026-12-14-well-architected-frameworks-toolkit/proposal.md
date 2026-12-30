# Proposal — well-architected-frameworks-toolkit

**Change:** `2026-12-14-well-architected-frameworks-toolkit`
**Domain:** `toolkit:well-architected-frameworks`
**Status:** Proposed

## What

Create a new toolkit that assesses cloud workloads against the official
Well-Architected Frameworks of Azure, AWS, and Google Cloud.

- One cross-provider assessment orchestrator (`well-architected-assessment`).
- One review skill per pillar per provider (17 skills), named
  `<provider>-review-<pillar>`:
  - Azure (5): reliability, security, cost-optimization,
    operational-excellence, performance-efficiency.
  - AWS (6): operational-excellence, security, reliability,
    performance-efficiency, cost-optimization, sustainability.
  - Google (6): operational-excellence, security, reliability,
    performance-optimization, cost-optimization, sustainability.
- Two cost-data skills per provider (6 skills), named
  `<provider>-estimate-costs` and `<provider>-analyze-costs`, covering
  retail pricing APIs (estimation) and actual spend (Cost Management,
  CUR/Cost Explorer, billing export).

49 skills in total (24 framework and cost skills above, plus 25 CNCF
domain study skills `cncf-study-<cert>-<domain>` for CKA, CKAD, OTCA,
CGOA, and KCA). Each skill is a slim shim plus a stub protocol that
lists its fill sources and procedure outline.

## Why

- All three providers publish official skill sets for this domain
  (AWS agent-toolkit-for-aws, Google skills `google-cloud-waf-*`,
  Microsoft azure-skills `azure-cost` plugin). This monorepo had none.
- The cost frontier work done for CCCBR showed the pattern: retail
  pricing APIs can estimate from an observable frontier, but actual
  spend needs billing-account access. That procedure belongs in a
  reusable skill, per provider.
- `architecture-evaluation-ieee42030` in fractional-cto evaluates
  architecture documentation generically. Provider framework workload
  assessment is a different job, with provider APIs and pillar rules.

## Non-goals

- No service-specific skills (AKS/GKE/App Service readiness and their
  cost variants). Service toolkits own those.
- No copied protocol bodies from reference repos. Official repos are
  Apache-2.0 references only. Protocols here are original text.
- No mutation of assessed workloads. Reviews are read-only by default.
