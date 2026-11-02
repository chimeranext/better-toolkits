# Tasks — fractional-cto-domain-families

## Family organization

- [ ] Restructure `skills/` into family folders per the design (Engagement,
      Process Engineering, Requirements, Standards, Strategy, Architecture,
      Metrics, Risk & Resilience, GRC).
- [ ] Drop `cto-` prefixes from any proposed names (toolkit is the context).

## New families (author from references)

### Strategy
- [ ] Author `skills/strategy/roadmap` (roadmapping, business alignment, portfolio).
- [ ] Author `skills/strategy/portfolio` (tech portfolio management, R&D strategy).
- [ ] Author `skills/strategy/rnd-alignment` (align R&D to business goals).

### Architecture
- [ ] Author `skills/architecture/decision` (ADRs, decision framing).
- [ ] Author `skills/architecture/stack-evaluation` (tech stack assessment/tradeoffs).
- [ ] Author `skills/architecture/migration` (legacy-to-cloud/modernization guidance).

### Metrics
- [ ] Author `skills/metrics/dora` (DORA: deployment frequency, lead time, MTTR, CFR).
- [ ] Author `skills/metrics/reliability` (SLO/SLI, availability).
- [ ] Author `skills/metrics/velocity` (engineering velocity analysis).
- [ ] Author `skills/metrics/team-health` (team health KPIs).
- [ ] Author `skills/metrics/exec-reporting` (executive dashboards/metrics narrative).

### Risk & Resilience
- [ ] Author `skills/risk/audit` (security/compliance audit framing).
- [ ] Author `skills/risk/incident-response` (IR plan, roles, runbook linkage).
- [ ] Author `skills/risk/disaster-recovery` (DR strategy, RPO/RTO).
- [ ] Author `skills/risk/resilience` (resilience engineering, fault injection links).

### GRC / Compliance (core)
- [ ] Author `skills/grc/iso27001`.
- [ ] Author `skills/grc/nist-csf`.
- [ ] Author `skills/grc/gdpr`.
- [ ] Author `skills/grc/hipaa`.
- [ ] Author `skills/grc/soc2`.
- [ ] Author `skills/grc/fedramp`.
- [ ] Author `skills/grc/pci-dss`.
- [ ] Author `skills/grc/eu-ai-act`.

## Integration

- [ ] Update `toolkits/fractional-cto-toolkit/README.md` skills table + Mermaid diagram with new families.
- [ ] Extend `/engineering-standards-audit` with new family focus areas.
- [ ] Marketplace plugin version bump (plugin.json) for fractional-cto-toolkit.
- [ ] Dogfood on `vertivolatam/monorepo` (audit → setup → verify).

## Verification

- [ ] No third-party skill files copied into the toolkit (grep for repo names).
- [ ] No `cto-` prefix on skill names.
- [ ] `check-skills-catalog.py` passes (skills registered in package.json catalog).
