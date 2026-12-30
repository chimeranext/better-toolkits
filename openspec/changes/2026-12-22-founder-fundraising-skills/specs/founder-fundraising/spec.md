# founder-fundraising Specification

## Purpose
Atomic founder-ops skills for raising a round, packaging a data room, and
finding design partners, placed in existing toolkits and reconciling with the
hubs they extend.

## ADDED Requirements

### Requirement: fund-design-round designs a round end to end
The `fund-design-round` skill SHALL guide readiness, round math (runway,
amount, dilution), instrument choice (SAFE, convertible note, priced round),
milestone plan, investor pipeline, materials, process cadence, term sheet, and
closing. It SHALL reference the `startup-lifecycle` hub instead of repeating
its fundraising or investor-matching content.

#### Scenario: Readiness gate fails
- **WHEN** the founder has no 12-month plan or no traction evidence
- **THEN** the protocol stops at the readiness gate and lists what must exist first

#### Scenario: Instrument choice is justified
- **WHEN** the founder chooses an instrument
- **THEN** the protocol records the amount, valuation cap or discount, and why the other instruments were rejected

### Requirement: fund-package-data-room builds a diligence package
The `fund-package-data-room` skill SHALL define the data-room folder index, the
source of each artifact, naming and permissions, redaction rules (secrets,
PII), a diligence checklist, and access by stage.

#### Scenario: Secret in a shared artifact
- **WHEN** an artifact would include API keys, credentials, or customer PII
- **THEN** the protocol requires redaction or exclusion before it enters the room

#### Scenario: Access by stage
- **WHEN** an investor is at an intro stage
- **THEN** only the teaser and the top-level index are shared; deeper folders open after the process advances

### Requirement: gtm-find-design-partners sources and converts partners
The `gtm-find-design-partners` skill SHALL define design-partner criteria,
sourcing channels, outreach, qualification, a pilot agreement, feedback
cadence, conversion to paid, and metrics. It SHALL reference `gtm-fit` for
segment and positioning and `revenue-strategy` for channel mix instead of
restating them.

#### Scenario: Partner does not match criteria
- **WHEN** a prospect lacks the problem urgency or the usage commitment
- **THEN** the protocol classifies it as a prospect, not a design partner

#### Scenario: Pilot converts
- **WHEN** a pilot meets its agreed outcome
- **THEN** the protocol has a conversion path to a paid agreement

### Requirement: Placement and registration
The skills SHALL live in the existing toolkits named in the design
(`startup-lifecycle-toolkit` for the two fund skills,
`app-gtm-release-toolkit` for design partners), each as an SSS pair, and
SHALL be registered in the toolkit `package.json`.

#### Scenario: Catalog check
- **WHEN** `check-skills-catalog` runs
- **THEN** the three new skill names appear exactly once in their toolkit catalogs
