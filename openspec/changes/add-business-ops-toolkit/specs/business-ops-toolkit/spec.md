# business-ops-toolkit Specification

## Purpose

Bounded FIN and HR operations for a venture: spreadsheet financial models,
accounts-payable preparation, accounts-receivable collection preparation,
candidate screening support, onboarding checklists, and registries of
contracts, permissions, expiries, and records. The toolkit is a set of
executable protocols and checklists for the bot, using spreadsheet and
document tools through the existing `gwscli` and Notion MCPs. The toolkit
executes no real payment, payroll, hiring decision, or contract signature;
every step with a legal or financial effect requires declared human
sign-off.

## ADDED Requirements

### Requirement: Human sign-off gate for legal and financial effects

Every skill SHALL stop at state `prepared / pending-sign-off` before any
step with a legal or financial effect, and SHALL require a declared human
sign-off record (approver name or role, date, scope, evidence link) before
the item state may advance. The toolkit SHALL NOT execute payments,
transfers, payroll, hires, contract signatures, renewals, terminations, or
receivable write-offs.

#### Scenario: Payment batch awaits approval

- **WHEN** the accounts-payable protocol prepares a payment batch sheet
- **THEN** the batch state is `prepared / pending-sign-off`, no payment instruction has been executed by the bot, and the sign-off log has no entry for the batch

#### Scenario: Paid state requires human evidence

- **WHEN** a human supplies evidence that a payment was executed outside the bot
- **THEN** the protocol records the sign-off entry (approver, date, amount, invoice ids, evidence link) and only then marks the invoices as paid

### Requirement: Excel financial model protocol

The toolkit SHALL provide the `excel-model-financials` protocol: locate or
create the workbook through `gwscli` Drive, keep Inputs, Calculations, and
Checks areas separate, compute totals by formula, attach a source note to
each assumption, report check results, and save scenario copies without
overwriting the base model.

#### Scenario: Agent builds a model scenario

- **WHEN** a user asks to model a scenario (for example revenue growth or a hiring plan cost)
- **THEN** the agent returns a workbook copy with named assumption cells, formula-driven results, a checks block with pass or fail per check, and a record of purpose, version, and sign-off state

### Requirement: Accounts payable preparation protocol

The toolkit SHALL provide the `ap-pay-suppliers` protocol: build the
payable queue from supplier invoices (supplier, invoice id, amount, due
date, purchase-order reference when one exists), flag duplicates by
supplier plus invoice id plus amount, record match status, and prepare a
payment batch sheet for human approval. The toolkit SHALL NOT execute the
payment.

#### Scenario: Agent prepares the payable queue

- **WHEN** a user asks who must be paid this week
- **THEN** the agent returns the queue ordered by due date, with duplicate flags and match status per invoice, and a draft batch sheet whose state is `prepared / pending-sign-off`

### Requirement: Accounts receivable preparation protocol

The toolkit SHALL provide the `ar-collect-receivables` protocol: build an
aging list from the receivables sheet, draft reminders from a
human-approved template, and log customer-stated promise-to-pay dates.
The toolkit SHALL NOT send reminders, grant discounts, or write off
receivables without declared human sign-off.

#### Scenario: Agent prepares collection follow-up

- **WHEN** a user asks which receivables are overdue
- **THEN** the agent returns the aging list bucketed by days overdue, one draft reminder per overdue account for human approval, and a collection log updated only with customer-stated dates

### Requirement: Candidate screening protocol

The toolkit SHALL provide the `recruiting-screen-candidates` protocol:
screen candidates only against job-related, human-supplied criteria,
record a per-candidate evidence note, and prepare a shortlist pack for a
human decision. The toolkit SHALL NOT invent exclusion criteria, SHALL NOT
use protected characteristics as criteria, and SHALL NOT send
candidate-facing messages or make hire or reject decisions.

#### Scenario: Agent screens a candidate pool

- **WHEN** a user supplies role requirements and a candidate list
- **THEN** the agent returns a pipeline record per candidate with pass or fail per stated criterion, the evidence for each result, and a shortlist pack marked `prepared / pending-sign-off`

### Requirement: Onboarding protocol

The toolkit SHALL provide the `hr-run-onboarding` protocol: a day-one and
week-one checklist covering access requests for a human to provision, an
equipment list, a schedule, an onboarding owner, documents for a human to
sign, and first tasks, with completion recorded in a log. The toolkit
SHALL NOT provision accounts, hold credentials, or sign documents.

#### Scenario: Agent runs a new-hire checklist

- **WHEN** a user announces a new hire with a start date
- **THEN** the agent creates the dated checklist, assigns each item an owner, and records completion as the human confirms each item

### Requirement: Contract and expiry registry protocol

The toolkit SHALL provide the `hr-admin-contracts` protocol (macro-plan
puesto 16 body: "permisos/contratos/vencimientos y registros"): a registry
of contracts, permissions, holders, start and expiry dates, notice
periods, and document locations; an expiry list ordered by date; and
renewal preparation drafts. The toolkit SHALL NOT sign, renew, amend, or
terminate contracts, and SHALL NOT present clause interpretation as legal
advice.

#### Scenario: Agent lists upcoming expiries

- **WHEN** a user asks which contracts expire soon
- **THEN** the agent returns the registry rows ordered by expiry date within the lookahead window, each with holder, type, notice period, and document location, with renewal drafts marked `prepared / pending-sign-off`

### Requirement: Legal limits are declared in every protocol

Every protocol SHALL state its legal limits: no real payment, payroll, or
hiring execution; no legal, tax, or accounting advice; vendor accounting
software is reference only; and the exact steps that require a qualified
human reviewer or a declared sign-off.

#### Scenario: User asks the bot to pay an invoice directly

- **WHEN** a user instructs the bot to execute a supplier payment
- **THEN** the agent refuses execution, prepares the batch sheet, and records the sign-off request for a named human approver
