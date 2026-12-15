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

### Requirement: Read-only assessment default

Assessment protocols SHALL be read-only by default. IaC discovery,
pricing lookups, and spend queries never mutate the assessed
workload. Findings carry pillar, evidence, and risk class.

#### Scenario: Review never mutates

- **WHEN** an assessment runs
- **THEN** it writes only its report artifacts and changes no
  cloud resource, budget, or workload configuration.
