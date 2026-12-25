# well-architected-frameworks-toolkit Specification

## Purpose

One toolkit that assesses cloud workloads against the official
Well-Architected Frameworks of Azure, AWS, and Google Cloud. One
`<provider>-review-<pillar>` skill per pillar per provider, one
cross-provider assessment orchestrator, and per-provider cost data
skills (`estimate` and `analyze`) with explicit observable-frontier
labeling.

## Requirements

### Requirement: Complete pillar taxonomy

The toolkit SHALL provide a review skill for every pillar of each
framework: Azure (reliability, security, cost-optimization,
operational-excellence, performance-efficiency), AWS
(operational-excellence, security, reliability,
performance-efficiency, cost-optimization, sustainability), and
Google (operational-excellence, security, reliability,
performance-optimization, cost-optimization, sustainability).
Skill names SHALL follow `<provider>-<verb>-<slug>` with verbs
`review`, `estimate`, and `analyze`, plus the provider-agnostic
entry `well-architected-assessment`.

#### Scenario: Every pillar has a home

- **WHEN** a reader lists `toolkits/well-architected-frameworks-toolkit/skills/`
- **THEN** each provider pillar appears as one
  `<provider>-review-<pillar>` skill folder.

#### Scenario: Skill validation passes

- **WHEN** `validate-skills.py` runs over the toolkit skills root
- **THEN** it exits 0 and every skill passes `check-sss-shims.py`
  with zero baseline entries for this toolkit.

### Requirement: CNCF domain completeness

The toolkit SHALL include one study skill per official exam domain for
CNCF CKA, CKAD, OTCA, CGOA, and KCA (25 skills), named
`cncf-study-<cert>-<domain>`. Each protocol SHALL state the domain
weight and cite the official curriculum source.

#### Scenario: Every CNCF domain has a study home

- **WHEN** a reader lists the toolkit skills
- **THEN** each CNCF domain from the hub taxonomy appears as one
  `cncf-study-<cert>-<domain>` skill folder.

### Requirement: Cost frontier labeling

Each cost protocol SHALL state what the observable frontier can and
cannot prove. Estimation protocols SHALL name the retail pricing API
and required inputs (service, region, SKU or size, instance count).
Actuals protocols SHALL name the billing source (Cost Management,
CUR/Cost Explorer, billing export) and the required access. Unknown
inputs SHALL be labeled assumptions, never silently filled.

#### Scenario: Missing SKU stays not verifiable

- **WHEN** an estimation runs without a known SKU or instance count
- **THEN** the protocol directs the agent to emit scenario ranges
  and a NOT VERIFIABLE verdict for the exact total.

### Requirement: Executable multi-cloud cost audit scripts

Each provider analyze protocol (`aws-analyze-costs`,
`azure-analyze-costs`, `google-analyze-costs`) SHALL name a vendored
read-only CLI audit script under its `scripts/` folder, adapted from
lapc506/personal-runbooks-portfolio (commit 83964ac1). Every script
SHALL take its scope explicitly (AWS profile argument, Azure
subscription argument, GCP project argument or `GCP_PROJECT`) and
SHALL NOT silently assume CLI config defaults for scope. The
assessment orchestrator script SHALL run each provider script
standalone-capable and merge one report. The Google analyze protocol
SHALL include a Google Workspace pooled-quota section (Gmail, Drive,
Photos) that labels Photos as not CLI-auditable in this toolkit.

#### Scenario: GCP script without a project fails closed
- **WHEN** `gcp-cost-audit.sh` runs without a project argument and without `GCP_PROJECT`
- **THEN** it exits with a usage error and queries nothing

#### Scenario: Provider script runs standalone
- **WHEN** a reader runs only `aws-cost-audit.sh` with a profile argument
- **THEN** it emits the AWS audit sections without the orchestrator or other clouds

#### Scenario: Workspace quota frontier is labeled
- **WHEN** a quota finding concerns Photos storage
- **THEN** the protocol directs the agent to the account storage page as ground truth and marks the CLI-only split NOT VERIFIABLE

### Requirement: Read-only assessment default

Assessment protocols SHALL be read-only by default. IaC discovery,
pricing lookups, and spend queries never mutate the assessed
workload. Findings carry pillar, evidence, and risk class.

#### Scenario: Review never mutates

- **WHEN** an assessment runs
- **THEN** it writes only its report artifacts and changes no
  cloud resource, budget, or workload configuration.
