# Design — add-business-ops-toolkit

## Source traceability (read this first)

The contract instructs: read macro-plan §5 Fase 7, §4 [FIN]/[HR], and §10
puestos 6/9/16/18/19; most FIN/HR content comes from description bodies or
stubs; cite puesto plus extract; do not invent functions.

Verification done in this worktree (base `origin/dev` @ `39e7cbc8`):

- No macro-plan file exists in this worktree, in `git ls-files`, or in
  `git log --all --name-only` paths for any local ref (searched for
  `macro` path names; no hits). The macro-plan is therefore an external
  orchestrator document, not a repo artifact at this base.
- The only puesto extract the contract itself states is puesto 16:
  "hr-admin-contracts: permisos/contratos/vencimientos y registros —
  puesto 16 cuerpo".
- Skill names and scope bounds stated verbatim in the contract:
  `excel-model-financials`, `ap-pay-suppliers`, `ar-collect-receivables`,
  `recruiting-screen-candidates`, `hr-run-onboarding`, `hr-admin-contracts`;
  FIN + HR ops "referenciales/operativos acotados"; protocols/checklists
  "ejecutables por el bot con herramientas de planilla/documentos vía MCPs
  existentes (gwscli/notion)"; "nada de ejecutar pagos/nómina reales: todo
  paso con efecto legal/financiero exige sign-off humano declarado".

| Puesto (macro-plan §10) | Skill | Extracto disponible en este worktree | Estado |
| --- | --- | --- | --- |
| 16 | `hr-admin-contracts` | "permisos/contratos/vencimientos y registros" (contrato, cuerpo del puesto 16) | Verificado contra el contrato |
| 6 | FIN (una de las tres skills FIN) | Sin extracto en repo; el contrato no asigna el número a una skill concreta | Asignación puesto→skill **no verificada** |
| 9 | FIN/HR | Sin extracto en repo; sin asignación concreta en el contrato | **No verificado** |
| 18 | FIN/HR | Sin extracto en repo; sin asignación concreta en el contrato | **No verificado** |
| 19 | FIN/HR | Sin extracto en repo; sin asignación concreta en el contrato | **No verificado** |

Consequence: each protocol cites the contract scope sentence and its skill
name as its source, and marks puestos 6/9/18/19 as unverified mapping. The
protocol steps are the minimal checklist implied by each skill name under
the contract bounds (spreadsheet/document work, no real payment or hiring).
Step detail is implementation work, not a macro-plan quotation. The
orchestrator must confirm the puesto mapping against the macro-plan body
before archive; this is recorded as a risk in the evidence file.

## D1 — Shared sign-off contract (all six skills)

Every protocol uses the same gate, from the contract sentence "todo paso
con efecto legal/financiero exige sign-off humano declarado":

- A step with legal or financial effect (pay, send a binding notice,
  extend or terminate a contract, approve a hire, write off a receivable,
  distribute a financial model externally) SHALL NOT be executed by the
  bot. The bot prepares the artifact and records state
  `prepared / pending-sign-off`.
- The human sign-off record contains: approver name or role, date, scope
  (amount, invoice id, contract id, or candidate id), and evidence link
  (for example the bank confirmation supplied by the human for a payment
  already executed outside the bot).
- Without that record, the bot MUST NOT mark an item as paid, collected,
  hired, signed, or renewed.

## D2 — Tooling surface (existing MCPs only)

Per contract: "herramientas de planilla/documentos vía MCPs existentes
(gwscli/notion)".

- Files (spreadsheets and documents): `gwscli drive` surface documented in
  `shared/references/gdrive-howto/protocol.md` (`search_files`,
  `create_file`, `download_file_content`, `get_file_metadata`). Protocols
  require verifying flags with `gwscli drive <action> --help` or
  `--schema` before use, following that shared protocol. Spreadsheet cell
  edits use whatever sheet action the installed `gwscli` exposes; the
  protocol says to confirm with `--help` first and, if no sheet write
  action exists, to produce a local CSV/XLSX artifact and record the
  verification as pending. No unverified subcommand is presented as fact.
- Registries and records (candidate pipeline, contract registry,
  onboarding log, sign-off log): the Notion MCP already configured for the
  workspace. Protocols name the required fields and the record to write;
  they do not invent tool names.
- Vendor accounting software (QuickBooks etc.) is reference only, per
  contract. No protocol calls a vendor API.

## D3 — FIN skills

- `excel-model-financials`: locate or create the workbook; separate
  Inputs, Calculations, and Checks areas; totals by formula, never by
  hard-coded values; assumption cells carry a source note; a checks block
  reports balance and obvious breakage; save a scenario copy instead of
  overwriting the base model; record model purpose, version, and sign-off
  state in Notion. Sign-off gate: external distribution or use of the
  model as the basis for a financial decision.
- `ap-pay-suppliers`: build the payable queue from supplier invoices
  (supplier, invoice id, amount, due date, purchase-order reference when
  one exists); run duplicate checks (same supplier + invoice id +
  amount); record three-way-match status where a PO exists; prepare the
  payment batch sheet. Sign-off gate: the human approves the batch and
  executes the payment outside the bot; the bot records
  `paid` only with human-supplied evidence.
- `ar-collect-receivables`: build the aging list from the receivables
  sheet (buckets by days overdue); draft reminders from a human-approved
  template; log promise-to-pay dates the customer states; record receipts
  only with human-supplied evidence. Sign-off gate: sending any reminder,
  and any write-off or discount decision.

## D4 — HR skills

- `recruiting-screen-candidates`: the human supplies the role requirements
  and must-have criteria; the bot builds a candidate pipeline record
  (Notion database or sheet with minimal personal data), screens each
  candidate against the stated criteria only, and prepares a shortlist
  pack with a per-candidate evidence note. Criteria must be job-related
  and human-supplied; the bot MUST NOT invent exclusion criteria or use
  protected characteristics. Sign-off gate: any candidate-facing message
  and the hire/reject decision.
- `hr-run-onboarding`: a day-one and week-one checklist (access requests
  for the human to provision, equipment list, schedule, onboarding owner,
  documents for the human to sign, first tasks); the bot tracks completion
  in a log. The bot does not provision accounts, hold credentials, or sign
  documents.
- `hr-admin-contracts`: registry of contracts, permissions, people, and
  expiries (puesto 16 body: "permisos/contratos/vencimientos y registros").
  Fields: holder, type, start date, expiry date, notice period, document
  location, status. The bot produces an expiry list ordered by date (a
  30/60/90 day lookahead is a configurable default in the protocol, not a
  macro-plan claim) and prepares renewal paperwork. Sign-off gate:
  signing, renewing, amending, or terminating any contract; interpretation
  of clauses is legal review work for a qualified human, never bot advice.

## D5 — Package shape

Mirrors `toolkits/logistics-toolkit/` and the revenue-growth skills pattern
(thin `SKILL.md` entries, protocol SSOT under `references/<skill>/`):

```text
toolkits/business-ops-toolkit/
├── .claude-plugin/plugin.json     # v0.1.0
├── package.json                   # v0.1.0, skills catalog (6 skills)
├── README.md                      # layout + legal limits
├── skills/<skill>/SKILL.md        # thin entry -> protocol SSOT
└── references/<skill>/protocol.md # SSOT: preflight, steps, sign-off, non-actions
```

Out of scope and untouched: root `.claude-plugin/marketplace.json`,
existing toolkits, shared hooks. `instructional-design-toolkit` is
referenced as pattern origin only.

## D6 — Multi-harness impact

- Claude Code / Cursor / OpenCode: skills are markdown entries plus
  protocol SSOT files, the same shape as `logistics-toolkit`. No
  harness-specific adapter code is added in this change.
- MCP surface: uses the already-registered `gwscli` and Notion MCPs.
  Nothing new to install; a workspace without those MCPs gets protocols
  that stop at preflight and record the missing surface.

## Risks

- Puesto mapping for 6/9/18/19 unverified (see source traceability). If the
  macro-plan body assigns different functions to those puestos, protocol
  steps must be reconciled before archive.
- `gwscli` sheet-write surface not smoke-tested here; protocols require
  `--help` verification and define the local-artifact fallback.
- FIN/HR protocols are operational checklists, not legal, tax, or
  accounting advice; each protocol states the qualified-human review point.
