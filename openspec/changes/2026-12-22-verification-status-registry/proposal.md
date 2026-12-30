# Proposal — verification status registry for skills

**Change:** `2026-12-22-verification-status-registry`
**Domain:** `area:meta`

## Why

There is no single place to answer two everyday questions:

- Which skills cannot be tested from Linux (a Windows-native tool, a GUI-only
  surface, a paid credential)?
- Which skills still lack a smoke test or a `/dogfood` run against the real
  artifact?

Today the answer is scattered across protocol prose, `[UNVERIFIED]` markers,
and session memory. A missing answer is read as "nothing to do", which is the
false-success pattern we reject (Jidoka).

## What

1. A dated registry `shared/references/verification-status/registry.yaml`: one
   record per skill that has something to say, with `state`, `host`,
   `reachable_from_linux`, `data-last-checked`, `smoke-last-ran`,
   `smoke-result`, `dogfood-last-ran`, `dogfood-result`, `evidence`.
2. A checker that validates the records (enums, ISO dates, invariants such as
   "verified requires a dogfood date") and prints the query lists:
   `host-blocked`, `smoke-pending`, `dogfood-pending`, and the unrecorded
   count against a shrink-only baseline.
3. A tag vocabulary for the protocol header (`[HOST-WIN]`, `[HOST-REMOTE]`,
   `[GUI-ONLY]`, `[CRED-BLOCKED]`, `[DATA-BLOCKED]`, `[SMOKE-PENDING]`,
   `[DOGFOOD-PENDING]`) as the visible coarse marker. The registry stays the
   queryable SSOT; tags are applied incrementally.
4. Unit tests for the checker.

## Success criteria

- [ ] `data-last-checked`, `smoke-last-ran`, `dogfood-last-ran` are fields of
      every record, and a record without them is invalid.
- [ ] The checker prints the three query lists and the unrecorded count.
- [ ] A `verified` record without a dogfood date fails.
- [ ] An unrecorded count above the baseline fails.
- [ ] Tests pass; CI green.

## Out of scope

- Applying tags to all 660 protocols (incremental follow-up).
- Running the pending smokes or dogfoods.
- Knowledge of skills that live outside this monorepo.
