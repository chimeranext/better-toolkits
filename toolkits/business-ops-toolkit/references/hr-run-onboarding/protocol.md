# hr-run-onboarding — protocol

## Source

Subordinate contract `fin-hr` (Wave 4-O): skill name `hr-run-onboarding`;
HR ops bounded to spreadsheet/document tools via existing MCPs
(`gwscli`/Notion); no real hires executed by the bot; steps with legal
effect require declared human sign-off. Macro-plan puesto mapping for the
HR skills (puestos 6/9/18/19) is not verifiable from this repository — see
the traceability table in
`openspec/changes/add-business-ops-toolkit/design.md`.

## Purpose

Run the day-one and week-one onboarding checklist for a new hire: the right
requests, owners, and documents are ready on time, and completion is
recorded honestly.

## Preflight

1. Get from the human: hire name, role, start date, work location type
   (office, remote, hybrid), manager, onboarding owner (buddy), and the
   standard access list for the role. The bot does not invent entitlements.
2. Locate the onboarding log (Notion page or sheet via
   `gwscli drive search_files`; verify flags with `--help` first). Create
   the hire's checklist page or tab if none exists.
3. Confirm the documents the human must sign (contract, policies, forms)
   come from the human's own templates. The bot lists them; it never
   generates legal documents.
4. No smoke test against a live workspace has been run for this protocol.

## Checklist

1. Day-one list: accounts to request (each with owner who provisions and
   requested-by date), equipment to issue, workspace or remote setup note,
   first-day schedule, buddy introduction, documents presented for signing.
2. Week-one list: role training sessions, key contacts, first deliverable,
   feedback checkpoints at day 1, day 7, and day 30 (dates computed from
   the start date and shown to the human).
3. Each item has an owner and a state: `pending`, `requested`, `done`,
   `blocked` (with the blocker note). The bot changes state only when the
   item owner confirms; "should be done by now" is not confirmation.
4. Access requests are listed with the exact account name and role needed.
   Credentials never pass through the bot: no passwords, tokens, or codes
   in the checklist, chat, or log.
5. Close-out at the human's confirmation: summary of completed, blocked,
   and waived items (waivers recorded with the waiving human's name).
   Until that confirmation exists, the checklist state is
   `prepared / pending-sign-off`.

## Sign-off gate

- Provisioning accounts, issuing equipment, and signing documents are
  human steps. The bot records the human's confirmation.
- Any checklist item that creates a legal record (signed contract filed,
  policy acknowledged) changes state only with the sign-off record:
  who confirmed, date, document id or location.
- Skipping a legally required item requires a named human waiver recorded
  in the log; the bot flags the skip, it does not silently drop items.

## Records written

- Per-hire checklist with owners and states, access-request list,
  completion log with confirmations and waivers.

## Explicit non-actions

- No account provisioning, credential handling, or permission grants.
- No document signing, generation of contracts, or legal interpretation.
- No state change to `done` without owner confirmation.
- No personal data beyond name, role, dates, and work contacts the human
  supplied for the checklist.

## Verification

- Re-read the checklist after each update; every `done` item names who
  confirmed and when. First live run: one hire, human reviews the
  close-out summary before it is treated as complete.
