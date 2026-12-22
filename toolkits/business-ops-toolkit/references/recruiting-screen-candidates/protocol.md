# recruiting-screen-candidates — protocol

## Source

Subordinate contract `fin-hr` (Wave 4-O): skill name
`recruiting-screen-candidates`; HR ops bounded to spreadsheet/document
tools via existing MCPs (`gwscli`/Notion); no real hires; every step with
legal effect requires declared human sign-off. Macro-plan puesto mapping
for the HR skills (puestos 6/9/18/19) is not verifiable from this
repository — see the traceability table in
`openspec/changes/add-business-ops-toolkit/design.md`.

## Purpose

Screen a candidate pool against criteria a human supplies, with evidence
per criterion, and hand the human a shortlist pack for the decision.

## Preflight

1. Get from the human, in writing: role title, must-have criteria,
   nice-to-have criteria, knockout criteria, and who owns the hire
   decision. Criteria must be job-related. If a criterion uses a protected
   characteristic or an unrelated proxy, stop and ask the human to restate
   the job-related requirement.
2. Confirm where candidate records live: a Notion database page or a sheet
   found via `gwscli drive search_files --query "title contains '<name>'"`
   (verify flags with `--help` first). Confirm the minimal-data fields in
   step 3 before touching any CV.
3. Data rule: record name, contact the human already holds, role, source,
   criteria results, and evidence notes. Do not copy national ids, health
   data, photos, or other sensitive data into the pipeline record.
4. No smoke test against a live candidate database has been run for this
   protocol.

## Checklist

1. Create one pipeline record per candidate: name, role, source, stage
   (`received`), date received.
2. For each criterion, record `met` / `not-met` / `no-evidence` plus the
   evidence pointer (CV section, portfolio link, note). `no-evidence` is
   never silently converted to `not-met`.
3. Knockout criteria (human-supplied only) produce an explicit flag with
   the criterion and the evidence. The bot flags; the human decides.
4. Build the shortlist pack: candidates meeting all must-haves first,
   then `no-evidence` cases needing one human check, each with its
   evidence table. State: `prepared / pending-sign-off`.
5. Draft interview questions tied to `no-evidence` items only. Drafts are
   for the human interviewer; the bot does not interview.

## Sign-off gate

- Any candidate-facing message (invitation, rejection, request for data)
  requires declared sign-off: approver, date, candidate ids, message id.
- The hire/reject decision is the named decision owner's, recorded with
  sign-off. The bot records the decision; it never takes it.
- Access to candidate records beyond the hiring team requires a separate
  human decision recorded in the pipeline.

## Records written

- Pipeline record per candidate (minimal fields, step 3), criteria evidence
  table, shortlist pack, sign-off log entries for messages and decisions.

## Explicit non-actions

- No invented criteria, knockouts, salary bands, or legal requirements.
- No screening on protected characteristics or unrelated proxies.
- No messages sent to candidates by the bot.
- No hire, reject, offer, or salary statement by the bot.
- No storage of sensitive personal data beyond the minimal fields.

## Verification

- Re-read the shortlist pack: every `met`/`not-met` has an evidence pointer;
  every `no-evidence` item is listed for the human. First live run uses a
  small pool and a human spot-check of at least two evidence notes.
