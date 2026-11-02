# Proposal — fractional-cto-domain-families

## Problem

The `fractional-cto-toolkit` covers only a subset of the CTO role. It is strong
on **engagement** (contracts, takeover), **process engineering** (SOP/playbook/
runbook), **requirements-first** (PRD→OpenSpec) and **engineering standards**
(scaffold/audit). Per the CTO-role references (MIT CTO Program, amazingCTO,
Splunk, Devox, freelancermap), the role also requires **strategy/roadmap**,
**architecture decisions**, **engineering metrics**, **risk & resilience**, and
**GRC/compliance** — none of which the toolkit currently covers.

The gap analysis (see `gap-analysis.md`, /tmp/opencode/gap-fcto) identifies
these as the five missing domains. The correct approach is **authoring new
skills from scratch**, grounded in the references — not cloning third-party
skill repos (those serve only as benchmark/evidence of capability).

## Proposal

Restructure the toolkit's skill surface around **domain families** (per the FFF
standard: families × internal taxonomy), without redundant `cto-` name prefixes
(the toolkit is the context). Add five new families authored from the references:

- **Strategy**: roadmap, portfolio, R&D alignment
- **Architecture**: decision (ADR), stack evaluation, migration
- **Metrics**: DORA, reliability, velocity, team health, executive reporting
- **Risk & Resilience**: audit, incident response, disaster recovery, resilience
- **GRC / Compliance** (core subset): ISO 27001, NIST CSF, GDPR, HIPAA, SOC 2,
  FedRAMP, PCI DSS, EU AI Act

Existing families are kept and refined (Engagement, Process Engineering,
Requirements, Standards). This change targets the **authoring/tasks**; it does
not clone or import third-party skill content.
