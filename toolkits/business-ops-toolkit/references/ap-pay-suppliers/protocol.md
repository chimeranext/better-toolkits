# ap-pay-suppliers — protocol

## Source

Subordinate contract `fin-hr` (Wave 4-O): skill name `ap-pay-suppliers`;
"nada de ejecutar pagos/nómina reales: todo paso con efecto legal/financiero
exige sign-off humano declarado". Macro-plan puesto mapping for the FIN
skills (puestos 6/9/18/19) is not verifiable from this repository — see the
traceability table in `openspec/changes/add-business-ops-toolkit/design.md`.

## Purpose

Turn supplier invoices into a due-date-ordered payable queue and a draft
payment batch that a human approves and executes outside the bot.

## Preflight

1. Locate the invoices workbook or folder:
   `gwscli drive search_files --query "title contains '<invoices-name>'"`.
   Verify flags with `--help` first, per
   `shared/references/gdrive-howto/protocol.md`.
2. Confirm required columns exist: supplier, invoice id, amount, currency,
   due date, purchase-order reference (optional). Missing invoice id or
   amount blocks that row; flag it, do not guess values.
3. Confirm the sheet-write surface (`gwscli sheets --help`); otherwise use
   the local CSV/XLSX fallback and record verification as pending. No smoke
   test against live invoices has been run for this protocol.

## Checklist

1. Collect one row per invoice: supplier, invoice id, amount, currency,
   issue date, due date, PO reference when one exists, source document link.
2. Duplicate check: same supplier + invoice id + amount appearing twice is
   flagged `duplicate-suspect` and excluded from the draft batch total.
3. Match status where a PO exists: `matched` (invoice data equals PO data),
   `variance` (list the differing fields), or `no-po`.
4. Order the queue by due date; subtotal by currency; never sum currencies
   into one total.
5. Prepare the batch sheet: the queued rows for the requested payment run,
   batch total per currency, state `prepared / pending-sign-off`.
6. Ask for a named approver. Do not proceed past this step without one.

## Sign-off gate

- The approver reviews the batch sheet and executes the payments in the
  company's own bank or payment tool. The bot executes no transfer.
- Record the sign-off: approver, date, batch id, per-currency totals,
  evidence link supplied by the human (for example the bank confirmation).
- Only after that record exists may the bot mark queue rows `paid` and
  link the evidence. Verbal "already paid" without evidence keeps the row
  at `prepared / pending-sign-off` with a note.

## Records written

- Payable queue rows with match and duplicate status.
- Batch sheet per payment run.
- Sign-off log entries (approver, date, batch id, totals, evidence link).

## Explicit non-actions

- No payment, transfer, or bank instruction execution by the bot.
- No row marked `paid` without human-supplied evidence.
- No invention of missing invoice ids, amounts, or due dates.
- No contact with suppliers about payment unless a human approves the
  exact message (see `ar-collect-receivables` for the draft pattern).

## Verification

- Re-read queue and batch after writing; totals must equal the sum of
  included rows per currency. First live run is a dry run: report
  verification status of the sheet-write surface and of duplicate flags.
