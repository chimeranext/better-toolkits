# ar-collect-receivables — protocol

## Source

Subordinate contract `fin-hr` (Wave 4-O): skill name
`ar-collect-receivables`; bounded FIN ops via spreadsheet/document tools;
every step with financial effect requires declared human sign-off.
Macro-plan puesto mapping for the FIN skills (puestos 6/9/18/19) is not
verifiable from this repository — see the traceability table in
`openspec/changes/add-business-ops-toolkit/design.md`.

## Purpose

Produce an overdue-receivables aging list, human-approved reminder drafts,
and a collection log, so a human runs the actual collection conversation.

## Preflight

1. Locate the receivables sheet:
   `gwscli drive search_files --query "title contains '<receivables-name>'"`.
   Verify flags with `--help` first, per
   `shared/references/gdrive-howto/protocol.md`.
2. Confirm columns: customer, invoice id, amount, currency, issue date,
   due date, status. Rows without a due date are flagged, not bucketed by
   guesswork.
3. Confirm a human-approved reminder template exists (tone, sender,
   payment instructions reference). Without one, step 4 produces a
   template proposal for human approval and stops.
4. Confirm the sheet-write surface (`gwscli sheets --help`); otherwise use
   the local CSV/XLSX fallback and record verification as pending. No
   smoke test against live receivables has been run for this protocol.

## Checklist

1. Build the aging list: buckets `current`, `1-30`, `31-60`, `61-90`,
   `90+` days overdue, per currency subtotals (never mix currencies).
2. For each overdue account, draft one reminder from the approved template:
   customer, invoice ids, amounts, due dates, proposed next step. State is
   `draft / pending-sign-off`.
3. Log customer-stated promise-to-pay dates exactly as stated, with the
   date the customer stated it and the channel. Do not convert a vague
   reply into a date.
4. Record receipts only from human-supplied evidence (bank confirmation or
   equivalent): date, amount, invoice ids covered.
5. Escalation note per account over the human-set threshold (default
   proposal: 60+ days): history of reminders sent by the human, promises
   made and kept or broken, suggested next human action. The bot suggests;
   the human decides.

## Sign-off gate

- Sending any reminder requires declared sign-off (approver, date, draft
  id or invoice list, evidence link to the approved send).
- Discounts, partial settlements, payment-plan terms, and write-offs are
  human decisions recorded with sign-off before the log state changes.
- Legal collection steps are outside this protocol entirely.

## Records written

- Aging list per run, reminder drafts, collection log (promises, evidence-
  backed receipts, sign-off entries).

## Explicit non-actions

- No reminder sent by the bot, automated or otherwise.
- No receivable marked collected, discounted, or written off without
  human evidence and sign-off.
- No invented promise dates, amounts, or customer statements.
- No legal threats or collection-agency language in drafts unless the
  human-approved template contains it.

## Verification

- Re-read the aging list after writing; bucket subtotals must equal the
  sum of included rows per currency. First live run is a dry run and
  reports the sheet-write verification status.
