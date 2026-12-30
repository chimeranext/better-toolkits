# Tasks — production-planning-costing

## OpenSpec first

- [x] T1: Write `proposal.md`, `design.md`, and `tasks.md`.
- [x] T2: Write `specs/production-planning-costing/spec.md`.

## Planning skills ([PLN])

- [x] T3: Write `production-plan-master` shim and protocol (MPS).
- [x] T4: Write `production-plan-materials` shim and protocol (MRP).
- [x] T5: Write `demand-forecast-plan` shim and protocol (forecast).

## Costing skills ([CST])

- [x] T6: Write `costing-process-orders` shim and protocol (job + process).
- [x] T7: Write `costing-allocate-abc` shim and protocol (ABC).
- [x] T8: Write `costing-analyze-break-even` shim and protocol (break-even).

## Verification and evidence

- [x] T9: Recompute every worked case with a command; record results.
- [x] T10: Check that no protocol copies transcript prose; check citations.
- [x] T11: Write `evidence/evidence-production-costing.md`.
- [x] T12: Commit in logical groups; validate each message with
      `prose_gate.py commit-msg`; stage only claimed paths.
- [x] T13: Delete the subordinate contract file before the last commit.

## Out of scope

- Toolkit `package.json` catalog entry (controller integrates).
- Root `marketplace.json` version bump (controller integrates).
- Any `[LOG]` logistics skill (Wave 1-B owns them).
