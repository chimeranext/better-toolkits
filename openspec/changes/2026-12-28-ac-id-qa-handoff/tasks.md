# Tasks — 2026-12-28-ac-id-qa-handoff

Issue: https://github.com/chimeranext/better-toolkits/issues/315

- [x] 1. Update BIB template, format standard, and portable BIB rule
- [x] 2. Enforce `- AC-NN [ ]` in `detect.py` and EARS bullet extract
- [x] 3. Add `qa-handoff.md`, config example, RTRM pointer
- [x] 4. Sync bilingual hooks into toolkits and bump plugin versions
- [x] 5. Run detect fixtures and ears-lint selftest

## QA traceability (four layers)

SSOT: `shared/references/engineering-standards/qa-traceability-four-layers.md`

| Layer | Artifact |
| --- | --- |
| 1 — Normative ACs | `openspec/specs/shared/bilingual-ac-qa-handoff/spec.md` |
| 2 — Stage manual QA | `shared/references/engineering-standards/qa-handoff.md` |
| 3 — Automated | `shared/hooks/bilingual/tests/test-detect.sh` |
| 4 — HITL round | N/A — harness protocol, no product UI |

### Scenario → verification mapping

| OpenSpec scenario | Automated test | Manual (SOP / Kiwi) | HITL case ID | Storybook (UI only) |
| --- | --- | --- | --- | --- |
| Linear-readable AC line passes | `shared/hooks/bilingual/tests/fixtures/pass-ac-ids.md` | qa-handoff.md § Always required | BIB-AC-01 | — |
| Legacy checkbox without id fails | `shared/hooks/bilingual/tests/fixtures/fail-ac-legacy-checkbox.md` | qa-handoff.md § Always required | BIB-AC-02 | — |
| Id without a leading bullet fails | `shared/hooks/bilingual/tests/fixtures/fail-ac-no-bullet.md` | qa-handoff.md § Always required | BIB-AC-03 | — |
| Missing assignee does not block handoff | `(pending review of qa-handoff.md + config example)` | qa-handoff.md § Optional consumer config | BIB-QA-01 | — |

### Handoff

- [ ] Manual cases from the SOP
- [ ] `/bug-squash` round with the `round.md` traceability copied from this table

Generic tracker handoff (optional QA assignee, evidence on `AC-NN` tick):
[`qa-handoff.md`](../../../shared/references/engineering-standards/qa-handoff.md).
