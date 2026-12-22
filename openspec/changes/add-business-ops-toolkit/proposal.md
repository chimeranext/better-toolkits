# Proposal

Change ID: `add-business-ops-toolkit`
Domain: `toolkit:business-ops-toolkit`

## Why

Finance (FIN) and human resources (HR) operations in a venture are repetitive
checklist work: financial models in spreadsheets, supplier payment queues,
receivable collection, candidate screening, onboarding, and contract and
permission registries. No toolkit in this monorepo covers that bounded
operational layer. This change creates a new toolkit,
`business-ops-toolkit`, with six skills that are executable protocols and
checklists for the bot. The bot works with spreadsheet and document tools
through existing MCPs (`gwscli`, Notion). The bot does not execute real
payments or real payroll. Every step with a legal or financial effect
requires a declared human sign-off.

Source instruction (subordinate contract, Wave 4-O, `fin-hr`): "toolkit
**nuevo** `business-ops-toolkit` (FIN + HR ops referenciales/operativos
acotados) con 6 skills" and "todo paso con efecto legal/financiero exige
sign-off humano declarado". The contract also requires reading macro-plan
§5 Fase 7, §4 [FIN]/[HR], and §10 puestos 6/9/16/18/19, and states that
most FIN/HR content comes from description bodies or stubs, so each skill
must cite puesto plus extract instead of inventing functions. See the
source traceability table in `design.md` for what could and could not be
verified from this worktree.

## What Changes

- New toolkit `toolkits/business-ops-toolkit/` with `.claude-plugin/plugin.json`,
  `package.json` with the skills catalog, and a `README.md` with legal limits.
- Three FIN skills, each a thin `SKILL.md` entry plus a protocol SSOT under
  `references/<skill>/protocol.md`:
  - `excel-model-financials` — build and check financial models in a spreadsheet.
  - `ap-pay-suppliers` — prepare the accounts payable queue and payment batch for human approval.
  - `ar-collect-receivables` — prepare receivable aging, reminder drafts, and a collection log.
- Three HR skills, each a thin `SKILL.md` entry plus a protocol SSOT:
  - `recruiting-screen-candidates` — screen candidates against human-supplied, job-related criteria and prepare a shortlist pack.
  - `hr-run-onboarding` — run the onboarding checklist and record completion.
  - `hr-admin-contracts` — maintain the registry of contracts, permissions, expiries, and records (puesto 16 body per contract: "permisos/contratos/vencimientos y registros").
- One OpenSpec capability, `business-ops-toolkit`, with ADDED requirements
  for the six skills, the human sign-off gate, and the legal limits.

## Capabilities

### New Capabilities

- `business-ops-toolkit`: Bounded FIN and HR operations — spreadsheet
  financial models, accounts payable preparation, accounts receivable
  collection preparation, candidate screening support, onboarding
  checklists, and contract/permission/expiry registries. Every step with a
  legal or financial effect requires declared human sign-off. The toolkit
  executes no real payment, payroll, hiring, or contract signature.

### Modified Capabilities

- (none — new toolkit, no existing spec affected)

## Impact

- New paths only: `toolkits/business-ops-toolkit/**` and
  `openspec/changes/add-business-ops-toolkit/**`.
- No change to the root marketplace manifest (explicitly out of scope in the
  contract). Registration of the new plugin in
  `.claude-plugin/marketplace.json` is a follow-up for the orchestrator.
- No change to existing toolkits. `instructional-design-toolkit` is
  referenced only as the origin of the skills-plus-protocol pattern, per the
  contract ("instructional-design solo se referencia").
- Tooling surface: existing MCPs only (`gwscli` for Drive/spreadsheet files,
  Notion for registries and records). No new MCP, no vendor accounting
  software integration.

## Non-goals

- Execute real payments, transfers, payroll, or hires.
- Sign contracts, accept terms, or send legally binding notices.
- Integrate vendor accounting software (QuickBooks and similar are reference
  mentions only, per contract).
- Provide legal, tax, or accounting advice. Protocols flag the steps that
  require a qualified human reviewer.
- Modify the root marketplace, existing toolkits, or shared hooks.

## Success criteria

- `openspec validate add-business-ops-toolkit` passes.
- `toolkits/business-ops-toolkit/package.json` skills catalog matches the
  six `skills/<name>/SKILL.md` folders exactly, and versions in
  `package.json` and `.claude-plugin/plugin.json` match.
- Each of the six protocols contains: preflight, numbered checklist steps,
  an explicit sign-off gate, the record the bot writes, and an explicit
  list of actions the bot must not take.
- Each protocol states its puesto source per the traceability table in
  `design.md`. No protocol claims a macro-plan function that the contract
  does not state.
- Commits are logical and Conventional Commits messages pass
  `shared/references/asd-ste100/scripts/prose_gate.py commit-msg`.
