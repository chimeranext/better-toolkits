# hr-admin-contracts — protocol

## Source

Macro-plan §10 puesto 16 body, as stated in the subordinate contract
`fin-hr`: "hr-admin-contracts: permisos/contratos/vencimientos y registros
— puesto 16 cuerpo". Contract bounds: HR ops bounded to
spreadsheet/document tools via existing MCPs (`gwscli`/Notion); no real
signatures executed by the bot; every step with legal effect requires
declared human sign-off.

## Purpose

Keep one trustworthy registry of contracts, permissions, people, and
expiry dates; surface what expires soon; prepare renewal paperwork for a
human to decide and sign.

## Preflight

1. Locate the registry (Notion database or sheet via
   `gwscli drive search_files --query "title contains '<registry-name>'"`;
   verify flags with `--help` first). If none exists, create it with the
   fields in step 2 and record the creation.
2. Registry fields (one row per contract or permission): holder (person or
   vendor), type (employment, contractor, vendor, license, permission),
   start date, expiry date, notice period in days, document location
   (link or Drive id), status (`active`, `expiring`, `renewal-prepared`,
   `signed`, `terminated`), owner.
3. Confirm the sheet-write surface (`gwscli sheets --help`); otherwise use
   the local CSV/XLSX fallback and record verification as pending. No
   smoke test against a live registry has been run for this protocol.

## Checklist

1. Register each contract or permission from the human-supplied document.
   Dates and notice periods are copied from the document; a date the
   document does not state is recorded as `unknown`, never estimated.
2. Expiry list: rows ordered by expiry date. The default lookahead is
   90 days, shown in 30/60/90 bands; the human can change the window. This
   window is a protocol default, not a macro-plan requirement.
3. For items inside the window, prepare a renewal pack: current document
   link, key dates copied verbatim, the human's decision options
   (renew as-is, renegotiate, terminate under notice terms). State:
   `prepared / pending-sign-off`.
4. Permissions follow the same rule: expiry and holder recorded; renewal
   or revocation is a human action recorded after the fact.
5. Status changes (`signed`, `terminated`) happen only from the sign-off
   record in the gate below, with the document location updated to the
   executed copy the human supplies.

## Sign-off gate

- Signing, renewing, amending, or terminating any contract requires
  declared sign-off before the registry state changes: approver, date,
  contract id, evidence link (executed document).
- Clause interpretation (what a clause means, what notice is valid, what
  penalties apply) is legal review by a qualified human. The bot quotes
  document text with its location; it never advises on interpretation.
- Sending a renewal or termination notice is a human send, recorded with
  sign-off like any other legal-effect step.

## Records written

- Registry rows with verbatim dates and document locations, expiry lists
  per run, renewal packs, sign-off log entries.

## Explicit non-actions

- No signing, renewing, amending, or terminating by the bot.
- No invented dates, notice periods, or clause summaries presented as
  fact; unknown values stay `unknown`.
- No legal advice on interpretation, validity, or risk.
- No registry state change without the sign-off record.

## Verification

- Re-read the registry after writes: every row has holder, type, and
  document location; every dated row matches its source document. Spot-
  check three rows against their documents on the first live run.
