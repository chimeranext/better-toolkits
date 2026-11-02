# Design — fractional-cto-domain-families

## 1. Family model (per FFF)

The toolkit's skills are organized as **families × internal taxonomy**. The
toolkit name is the context; skills do not repeat a `cto-` prefix.

| Family | Status | Internal taxonomy |
| --- | --- | --- |
| Engagement | existing → extend | nda, assessment, takeover, psa, retainer |
| Process Engineering | existing → refine | standardization, triage, sop, playbook, runbook, document-it/this |
| Requirements | existing → refine | requirements-authoring |
| Standards | existing → extend | engineering-standards-setup/audit |
| Strategy | **new (author)** | roadmap, portfolio, rnd-alignment |
| Architecture | **new (author)** | decision (ADR), stack-evaluation, migration |
| Metrics | **new (author)** | dora, reliability, velocity, team-health, exec-reporting |
| Risk & Resilience | **new (author)** | audit, incident-response, disaster-recovery, resilience |
| GRC / Compliance | **new (author)** | iso27001, nist-csf, gdpr, hipaa, soc2, fedramp, pci-dss, eu-ai-act (core) |

## 2. Authoring sources (evidence, not clone)

Each new skill is authored from the CTO-role references:

| Family | Primary references |
| --- | --- |
| Strategy | MIT CTO Program (roadmapping, portfolio, R&D), Devox (Visionary), amazingCTO |
| Architecture | MIT, Splunk (product/platform leadership), Devox (architecture) |
| Metrics | Splunk (reliability, velocity, team health), DORA; benchmark: cto-os-skills |
| Risk & Resilience | Splunk (cybersecurity & compliance), Devox (security & privacy); benchmark: cto-os-skills |
| GRC / Compliance | Splunk, Devox, Sushegaad GRC (benchmark only) |

Third-party skill repos are used **as benchmark/evidence only** — never copied.

## 3. Integration

- New skills land in `toolkits/fractional-cto-toolkit/skills/<family>/…`.
- The README skill table + engagement Mermaid diagram are updated to include the
  new families.
- `/engineering-standards-audit` (already parallelizable per family) gains the
  new families as focus areas.
- Marketplace plugin version bump (plugin.json) for the toolkit.

## 4. Non-goals

- No cloning/importing third-party skill content.
- No prefixed `cto-` skill names.
- No new toolkit (stays within fractional-cto-toolkit).
