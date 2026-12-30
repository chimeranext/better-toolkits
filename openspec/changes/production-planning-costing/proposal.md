# Proposal — production-planning-costing

## Why

The macro-plan (Phase 2D, sections 5 and 11 of
`MACRO-PLAN-puestos-bots-y-toolkits.md`) assigns six new skills to
`manufacturing-robotics-toolkit`: three production-planning skills and three
costing skills. It declares this toolkit the single source of truth (SSOT)
for planning and costing. The logistics toolkit (`[LOG]`) consumes these
skills by reference. It does not copy them.

The source material is six analyzed transcripts on this machine
(`/tmp/opencode/yt/subs/<id>.es.srt`): `quNqb4NzBIw` (production planning
workshop), `GN7HsLEBn5U` (job-order costing), `oa2ks623BHE` (process
costing), `5QqYOySDqNY` (ABC costing in purchasing), `QBUBWzCsXYQ` (ABC
costing, traditional versus ABC case), and `yKw1xEHRipE` (production cost
analysis case, multi-department).

## What Changes

- New capability `production-planning-costing` in
  `manufacturing-robotics-toolkit`, with six skills:
  - `production-plan-master` — master production schedule (MPS).
  - `production-plan-materials` — material requirements planning (MRP).
  - `demand-forecast-plan` — demand forecast for planning.
  - `costing-process-orders` — job-order and process costing.
  - `costing-allocate-abc` — activity-based costing (ABC) allocation.
  - `costing-analyze-break-even` — break-even and margin analysis.
- Each skill is a thin SSS shim (`skills/<slug>/SKILL.md`) that points to
  one substantive protocol (`references/<slug>/protocol.md`).
- Each protocol states a step-by-step method, formulas, inputs and
  outputs, transcript citations (video id + timestamp), and one worked
  numeric case that a reader can recompute.

## Capabilities

### New Capabilities

- `production-planning-costing`: production planning (forecast, MPS, MRP)
  and product/process costing (job costing, process costing, ABC,
  break-even) for manufacturing startups.

### Modified Capabilities

- (none). The toolkit `package.json` catalog and the root
  `marketplace.json` stay unchanged in this change. The controller
  integrates them.

## Impact

- New files only: this OpenSpec change, six `SKILL.md` shims, six
  `protocol.md` files, and one evidence file.
- No logistics skill changes. `[LOG]` references these protocols; it does
  not duplicate them.
- No code, no binary, and no external service. Each worked case is a
  hand-checkable calculation.

## Non-goals

- No general ERP or scheduling software.
- No copied transcript prose. Protocols state original insights with a
  video id and timestamp citation per claim group.
- No production-plan or costing data for any real company.

## Success Criteria

- Every protocol has: method, formulas, inputs, outputs, citations, and a
  reproducible numeric case.
- Every protocol declares the SSOT rule for `[LOG]` where it applies.
- The evidence file lists files, commands with results, verified cases,
  and open uncertainties.
