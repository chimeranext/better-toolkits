# Business Ops Toolkit

Bounded FIN and HR operations for a venture: spreadsheet financial models,
accounts-payable and accounts-receivable preparation, candidate screening
support, onboarding checklists, and contract/permission/expiry registries.
Each skill is an executable protocol and checklist for the bot, using
spreadsheet and document tools through the existing `gwscli` and Notion
MCPs.

## Legal limits (read first)

- The bot executes **no real payments, transfers, payroll, hires, or
  contract signatures**. It prepares artifacts and records.
- Every step with a legal or financial effect requires a **declared human
  sign-off**: approver name or role, date, scope (amount, invoice id,
  contract id, candidate id), and evidence link. Without that record, item
  state stays `prepared / pending-sign-off`.
- The bot marks an invoice `paid` or a receivable `collected` only with
  human-supplied evidence of the external operation.
- Protocols are operational checklists, **not legal, tax, or accounting
  advice**. Contract clause interpretation, tax treatment, and employment
  decisions require a qualified human reviewer.
- Vendor accounting software (QuickBooks and similar) is **reference only**.
  No protocol calls a vendor API.
- Candidate screening uses only job-related criteria supplied by a human.
  The bot never invents exclusion criteria and never uses protected
  characteristics.

## Skills

| Skill | Domain | Bot prepares | Human sign-off gate |
| --- | --- | --- | --- |
| `excel-model-financials` | FIN | Workbook model with assumptions, formulas, checks | External distribution or decision use of the model |
| `ap-pay-suppliers` | FIN | Payable queue, duplicate flags, payment batch sheet | Batch approval and payment execution (outside the bot) |
| `ar-collect-receivables` | FIN | Aging list, reminder drafts, collection log | Sending reminders; discounts; write-offs |
| `recruiting-screen-candidates` | HR | Pipeline records, screening evidence, shortlist pack | Candidate messages; hire/reject decision |
| `hr-run-onboarding` | HR | Day-one/week-one checklist and completion log | Account provisioning; document signing |
| `hr-admin-contracts` | HR | Contract/permission registry, expiry list, renewal drafts | Signing, renewing, amending, terminating contracts |

Source traceability: macro-plan puesto 16 body ("permisos/contratos/
vencimientos y registros") maps to `hr-admin-contracts`. The puesto mapping
for puestos 6/9/18/19 is not verifiable from this repository (no macro-plan
file at the base commit); see the source traceability table in
`openspec/changes/add-business-ops-toolkit/design.md`. No skill claims a
macro-plan function beyond the contract scope statement.

## Layout

- `skills/<name>/SKILL.md` — thin entries (name, triggers, scope)
- `references/<name>/protocol.md` — protocol SSOT per skill: preflight,
  checklist steps, sign-off gate, records written, explicit non-actions
- `.claude-plugin/plugin.json`, `package.json` — identity, version, and the
  skills catalog (keep both versions in sync)

## Tooling surface

- Files and spreadsheets: `gwscli drive` (see
  `shared/references/gdrive-howto/protocol.md` in this monorepo). Verify
  flags with `--help` or `--schema` before writing; if no sheet-write
  action exists, produce a local CSV/XLSX artifact and record verification
  as pending.
- Registries and records: the Notion MCP already configured for the
  workspace (candidate pipeline, contract registry, onboarding log,
  sign-off log).

Out of scope: root marketplace registration (follow-up by the orchestrator),
existing toolkits, and any live operation against real accounts. No smoke
test against a real spreadsheet or Notion workspace was run for this
initial version; protocols declare that verification as pending until a
human runs one.
