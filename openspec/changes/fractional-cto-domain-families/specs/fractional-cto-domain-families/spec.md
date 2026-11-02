# Specs — fractional-cto-domain-families

## ADDED Requirements

### Requirement: Domain-family organization

The fractional-cto-toolkit SHALL organize its skills into domain families per the
FFF standard, with the toolkit name providing context — no `cto-` prefix on
individual skill names.

#### Scenario: Family layout
- **WHEN** a new skill is added to the toolkit
- **THEN** it lives under a family folder (`skills/<family>/…`) and its name
  does not repeat the `cto-` prefix

### Requirement: New families authored (Strategy, Architecture, Metrics, Risk & Resilience, GRC)

The toolkit SHALL add five new families, each authored from the CTO-role
references (MIT, amazingCTO, Splunk, Devox, freelancermap):

- **Strategy**: roadmap, portfolio, R&D alignment
- **Architecture**: decision (ADR), stack evaluation, migration
- **Metrics**: DORA, reliability, velocity, team health, executive reporting
- **Risk & Resilience**: audit, incident response, disaster recovery, resilience
- **GRC / Compliance** (core subset): ISO 27001, NIST CSF, GDPR, HIPAA, SOC 2,
  FedRAMP, PCI DSS, EU AI Act

#### Scenario: Strategy family exists
- **WHEN** a CTO needs a technology roadmap
- **THEN** the `roadmap` skill is available under the Strategy family

#### Scenario: GRC core subset available
- **WHEN** a CTO needs compliance guidance for ISO 27001
- **THEN** the `iso27001` skill is available under the GRC family (core)

### Requirement: No cloning of third-party skills

The toolkit SHALL NOT clone or import third-party skill content; third-party
repos are used as benchmark/evidence only.

#### Scenario: Authoring provenance
- **WHEN** a new skill is authored
- **THEN** its content is written from the references, and no third-party skill
  file is copied into the toolkit

### Requirement: Integration with standards audit

`/engineering-standards-audit` SHALL expose the new families as focus areas, so
the audit can be parallelized per family (one subagent per family).

#### Scenario: Audit focuses on a new family
- **WHEN** `/engineering-standards-audit --focus metrics` runs
- **THEN** it audits the Metrics family and reports findings

### Requirement: Documentation update

The toolkit README SHALL list the new families in the skills table and in the
engagement Mermaid diagram.

#### Scenario: README reflects families
- **WHEN** a reader opens the toolkit README
- **THEN** all families (existing + new) are present in the skills table and the
  orchestration diagram
