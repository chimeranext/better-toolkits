# Tasks — add-business-ops-toolkit

Change: `add-business-ops-toolkit` · Domain: `toolkit:business-ops-toolkit`
Branch: `feat/finance-hr-ops` (base `origin/dev` @ `39e7cbc8`)

## Implementation

- [x] T1: Write OpenSpec change artifacts — `proposal.md`, `design.md` (with puesto source traceability), delta spec `specs/business-ops-toolkit/spec.md`
- [x] T2: Scaffold `toolkits/business-ops-toolkit/` — `.claude-plugin/plugin.json` (v0.1.0), `package.json` (v0.1.0, skills catalog), `README.md` with legal limits
- [x] T3: FIN skills — `excel-model-financials`, `ap-pay-suppliers`, `ar-collect-receivables` (`SKILL.md` thin entries + `references/<skill>/protocol.md` SSOT)
- [x] T4: HR skills — `recruiting-screen-candidates`, `hr-run-onboarding`, `hr-admin-contracts` (puesto 16 body: "permisos/contratos/vencimientos y registros")
- [x] T5: Every protocol declares preflight, checklist, sign-off gate (`prepared / pending-sign-off`), records written, explicit non-actions, verification

## Verification

- [x] T6: `openspec validate add-business-ops-toolkit` passes
- [x] T7: Catalog check — `package.json` skills list equals the six `skills/` folders; `package.json` and `plugin.json` versions match; every protocol contains the required sections
- [x] T8: Commit messages validated with `shared/references/asd-ste100/scripts/prose_gate.py commit-msg`; staging limited to claimed paths
- [x] T9: Evidence recorded in `evidence/evidence-fin-hr.md`

## Out of scope (explicit, per subordinate contract)

- [ ] Root `.claude-plugin/marketplace.json` registration of the new plugin (orchestrator follow-up)
- [ ] Live smoke test against a real spreadsheet, Notion workspace, `gwscli` sheet-write surface, payments, or candidates (protocols declare this pending)
- [ ] Macro-plan puesto 6/9/18/19 mapping confirmation (macro-plan file absent from this repo at base; orchestrator to confirm before archive)
- [ ] Sync living specs and archive (human OK only, standard OPSX lifecycle)
