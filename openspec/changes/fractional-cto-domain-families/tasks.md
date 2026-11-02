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

### GRC / Universal
- [ ] Author `skills/grc/iso27001`.
- [ ] Author `skills/grc/iso27701`.
- [ ] Author `skills/grc/iso42001`.
- [ ] Author `skills/grc/nist-800-53`.
- [ ] Author `skills/grc/nist-csf`.
- [ ] Author `skills/grc/nist-ai-rmf`.
- [ ] Author `skills/grc/soc2`.
- [ ] Author `skills/grc/pci-dss`.
- [ ] Author `skills/grc/swift-csp`.
- [ ] Author `skills/grc/cis-controls`.
- [ ] Author `skills/grc/wcag`.
- [ ] Author `skills/grc/tprm`.

### GRC / Regional (USMCA · LATAM · APAC · EMEA)
- [ ] Author `skills/grc/hipaa` (US).
- [ ] Author `skills/grc/fedramp` (US).
- [ ] Author `skills/grc/cmmc` (US).
- [ ] Author `skills/grc/sox-itgc` (US).
- [ ] Author `skills/grc/section-508` (US).
- [ ] Author `skills/grc/tsa` (US).
- [ ] Author `skills/grc/ear` (US export).
- [ ] Author `skills/grc/itar` (US export).
- [ ] Author `skills/grc/ccpa` (US/California).
- [ ] Author `skills/grc/lgpd` (Brazil).
- [ ] Author `skills/grc/dpdpa` (India).
- [ ] Author `skills/grc/ism` (Australia).
- [ ] Author `skills/grc/nzism` (New Zealand).
- [ ] Author `skills/grc/vietnam-pdpl` (Vietnam).
- [ ] Author `skills/grc/china-pipl` (China — PIPL/DSL/CSL data & cyber; Shenzhen/Guangdong/Yiwu hubs; DataGuidance + Latham & Watkins refs).
- [ ] Author `skills/grc/china-trademarks` (China — first-to-file; Madrid Protocol vs Direct National Filing; CNIPA sub-classes; Corsearch/Woodburn/Trademark Partners/CBL/China Briefing refs).
- [ ] Author `skills/grc/hong-kong-pdpo` (Hong Kong).
- [ ] Author `skills/grc/singapore-pdpa` (Singapore).
- [ ] Author `skills/grc/japan-appi` (Japan).
- [ ] Author `skills/grc/south-korea-pipa` (South Korea).
- [ ] Author `skills/grc/taiwan-pdpa` (Taiwan/Taipei).
- [ ] Author `skills/grc/gdpr` (EU).
- [ ] Author `skills/grc/eu-ai-act` (EU).
- [ ] Author `skills/grc/dora` (EU).
- [ ] Author `skills/grc/csrd` (EU).
- [ ] Author `skills/grc/nis2` (EU).
- [ ] Author `skills/grc/tisax` (EU/auto).
- [ ] Author `skills/grc/cyber-essentials` (UK).
- [ ] Author `skills/grc/uae-grc` (UAE).
- [ ] Author `skills/grc/saudi-arabia-grc` (Saudi Arabia).
- [ ] LATAM gaps — author jurisdiction profiles (or mark to-author) for: Costa Rica,
      Colombia, Mexico, Panama, Guatemala, El Salvador, Chile, Argentina.

## Handover procedures

- [ ] Author `skills/handover/risk-to-cro` (Risk & Resilience → Chief Risk Officer).
- [ ] Author `skills/handover/grc-to-cco` (GRC Universal/Regional → Chief Compliance Officer).
- [ ] Author `skills/handover/metrics-to-vpeng` (Metrics → VP Engineering).
- [ ] Author `skills/handover/architecture-to-principal` (Architecture → Principal Architect).
- [ ] Author `skills/handover/strategy-to-board` (Strategy → CEO / Board).
- [ ] Author `skills/handover/engagement-to-board` (Engagement → CEO / Board).
- [ ] Author `skills/handover/process-to-ops` (Process Engineering → Ops / COO).
- [ ] Author `skills/handover/requirements-to-cpo` (Requirements → CPO / Product).
- [ ] Author `skills/handover/standards-to-vpeng` (Standards → VP Engineering).

## Integration

- [ ] Update `toolkits/fractional-cto-toolkit/README.md` skills table + Mermaid diagram with new families.
- [ ] Extend `/engineering-standards-audit` with new family focus areas.
- [ ] Marketplace plugin version bump (plugin.json) for fractional-cto-toolkit.
- [ ] Dogfood on `vertivolatam/monorepo` (audit → setup → verify).

## Verification

- [ ] No third-party skill files copied into the toolkit (grep for repo names).
- [ ] No `cto-` prefix on skill names.
- [ ] `check-skills-catalog.py` passes (skills registered in package.json catalog).
