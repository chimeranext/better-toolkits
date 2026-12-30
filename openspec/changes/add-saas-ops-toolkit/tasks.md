# Tasks — add-saas-ops-toolkit

Change: `add-saas-ops-toolkit` · Spec: `specs/saas-ops-toolkit/spec.md`

## Phase A — Sources read

- [x] T1: Read the contract in `subordinate-saas-ops.md` in full.
- [x] T2: Search the repository for the macro-plan named in the
  contract. Result: no macro-plan file exists at the base commit.
  Recorded in the proposal and in the evidence file.
- [x] T3: Read peer patterns: `toolkits/logistics-toolkit/`
  (plugin.json, package.json, README, skill shim),
  `toolkits/revenue-growth-toolkit/skills/` (revenue-ops,
  revenue-ops-triage, social-publishing), and
  `shared/skills/gwscli*` (thin shim + protocol split, recipe
  pattern, safety lines).

## Phase B — Toolkit scaffold

- [x] T4: `toolkits/saas-ops-toolkit/package.json` (v0.1.0, six-skill
  catalog) and `.claude-plugin/plugin.json` (v0.1.0, BSL-1.1).
- [x] T5: `toolkits/saas-ops-toolkit/README.md` with the frontier
  table against `revenue-growth-toolkit`.

## Phase C — Skills and protocols

- [x] T6: `clickup-manage-tasks` — shim plus protocol.
- [x] T7: `airtable-manage-bases` — shim plus protocol.
- [x] T8: `calendly-schedule-meetings` — shim plus protocol.
- [x] T9: `typeform-build-forms` — shim plus protocol.
- [x] T10: `activecampaign-manage-campaigns` — shim plus protocol.
- [x] T11: `nocrm-manage-pipeline` — shim plus protocol.
- [x] T12: Every protocol states auth by environment variable,
  check-first, read-before-write, check-before-write, and
  read-back after write. Every protocol states that live
  check is pending.

## Phase D — OpenSpec material

- [x] T13: `.openspec.yaml`, `proposal.md`, `design.md`, `tasks.md`,
  and `specs/saas-ops-toolkit/spec.md`.

## Phase E — Check and commits

- [x] T14: Run the repository skill validators scoped to this
  toolkit and record exact results in the evidence file.
- [x] T15: Run `openspec check add-saas-ops-toolkit --strict`.
- [x] T16: Check each commit message with
  `shared/references/asd-ste100/scripts/prose_gate.py commit-msg`.
- [x] T17: Stage the claimed paths only. Delete
  `subordinate-saas-ops.md` before the last commit. No push.
- [x] T18: Write `evidence/evidence-saas-ops.md` with files,
  commands, exact results, and open items.
