# Evidence — fin-hr (Wave 4-O)

Worktree: `.agents/worktrees/fin-hr` · Branch: `feat/finance-hr-ops`
Base: `origin/dev` @ `39e7cbc8` · Mode: direct, single implementer, no subagents, no push.

## Contract executed

`subordinate-fin-hr.md` at the worktree root. Objective: new toolkit
`business-ops-toolkit` (bounded FIN + HR ops) with 6 skills; protocols/
checklists executable by the bot via existing spreadsheet/document MCPs
(`gwscli`/Notion); no real payments/payroll; every legal/financial-effect
step requires declared human sign-off.

## Source finding (load-bearing)

The contract says to read macro-plan §5 Fase 7, §4 [FIN]/[HR], and §10
puestos 6/9/16/18/19, and to cite puesto + extract, not invent functions.

- Searched this worktree, `git ls-files`, and `git log --all --name-only`
  path names for `macro`: **no macro-plan file exists in any local ref at
  base `39e7cbc8`**. The macro-plan is an external orchestrator document.
- Only puesto extract available: puesto 16 body stated in the contract
  itself — "hr-admin-contracts: permisos/contratos/vencimientos y
  registros". Used verbatim in `hr-admin-contracts`.
- Puestos 6/9/18/19 mapping to specific skills: **unverified**. Each FIN/HR
  protocol cites the contract skill name + scope sentence as its source and
  marks the puesto mapping unverified. Full table:
  `openspec/changes/add-business-ops-toolkit/design.md`
  ("Source traceability").
- Risk: if the macro-plan body assigns different functions to puestos
  6/9/18/19, protocol steps must be reconciled before archive. Orchestrator
  action required.

## Paths created (claimed scope only)

OpenSpec change `openspec/changes/add-business-ops-toolkit/`:

- `.openspec.yaml`
- `proposal.md`
- `design.md`
- `tasks.md`
- `specs/business-ops-toolkit/spec.md`
- `evidence/evidence-fin-hr.md` (this file)

Toolkit `toolkits/business-ops-toolkit/`:

- `.claude-plugin/plugin.json` (v0.1.0)
- `package.json` (v0.1.0, skills catalog with the 6 skills)
- `README.md` (layout + legal limits)
- `skills/excel-model-financials/SKILL.md`
- `skills/ap-pay-suppliers/SKILL.md`
- `skills/ar-collect-receivables/SKILL.md`
- `skills/recruiting-screen-candidates/SKILL.md`
- `skills/hr-run-onboarding/SKILL.md`
- `skills/hr-admin-contracts/SKILL.md`
- `references/excel-model-financials/protocol.md`
- `references/ap-pay-suppliers/protocol.md`
- `references/ar-collect-receivables/protocol.md`
- `references/recruiting-screen-candidates/protocol.md`
- `references/hr-run-onboarding/protocol.md`
- `references/hr-admin-contracts/protocol.md`

Untouched per contract: root `.claude-plugin/marketplace.json`, all existing
toolkits, shared hooks. `instructional-design-toolkit` referenced as pattern
origin only. No push performed.

## Commands run and results

| Command | Result |
| --- | --- |
| `git status --porcelain; git branch --show-current; git log --oneline -3` | Clean tree at start; branch `feat/finance-hr-ops`; HEAD `39e7cbc8` |
| `git log --all --pretty=format: --name-only \| sort -u \| grep -i macro` (+ `git ls-files \| grep -i macro`) | No macro-plan path in any ref (source finding above) |
| `openspec validate add-business-ops-toolkit` | `Change 'add-business-ops-toolkit' is valid` |
| `python3 /tmp/opencode/check_fin_hr.py` (catalog = skills dirs, `package.json`/`plugin.json` versions equal = 0.1.0, every `SKILL.md` has matching `name:`, every protocol contains Preflight / Sign-off gate / Records written / Explicit non-actions / Verification and the `pending-sign-off` state) | First run FAILED on `hr-run-onboarding` (missing `pending-sign-off`); protocol fixed; re-run: `ALL CHECKS PASS` |
| `python3 shared/references/asd-ste100/scripts/prose_gate.py --selftest` | `selftest OK` |
| `python3 shared/references/asd-ste100/scripts/prose_gate.py commit-msg /tmp/opencode/msg{1..5}.txt` | All 5 commit messages exit 0 |

Commit commands (logical CvC commits, staging only claimed paths, message
files validated above with `prose_gate.py commit-msg`):

1. `docs(openspec): add business-ops-toolkit change` — `.openspec.yaml`, `proposal.md`, `design.md`, `tasks.md`, `specs/business-ops-toolkit/spec.md`
2. `feat(business-ops): scaffold business-ops-toolkit package` — `plugin.json`, `package.json`, `README.md`
3. `feat(business-ops): add FIN ops skills and protocols` — 3 FIN `SKILL.md` + 3 FIN protocols
4. `feat(business-ops): add HR ops skills and protocols` — 3 HR `SKILL.md` + 3 HR protocols
5. `docs(business-ops): record fin-hr evidence` — this evidence file

`subordinate-fin-hr.md` deleted before the last commit, per contract (it is
not committed).

## What was NOT verified (declared, not hidden)

- No live smoke test: no real spreadsheet, Notion workspace, `gwscli`
  sheet-write surface, payment, candidate, or contract was touched. Every
  protocol declares this and defines the `--help`-verification step plus
  the local-artifact fallback.
- `gwscli drive` commands used (`search_files`, `create_file`,
  `download_file_content`) are copied from the documented surface in
  `shared/references/gdrive-howto/protocol.md`; no unverified subcommand is
  presented as fact.
- Root marketplace registration is out of scope per contract (orchestrator
  follow-up); the new plugin is therefore not yet installable from the
  marketplace manifest.
- Puesto 6/9/18/19 mapping unverified (see source finding).

## Hypotheses checked

1. "Macro-plan is in the repo" — **rejected** (no path in any ref).
2. "Catalog/version drift like `logistics-toolkit` (package 0.1.8 vs plugin
   0.2.2)" — avoided: both files pinned at 0.1.0 and asserted equal by the
   check script.
3. "Protocols can execute payments/hires" — rejected by design: every
   protocol stops at `prepared / pending-sign-off`; `paid`/`collected`/
   `signed` states require human evidence + sign-off record.
