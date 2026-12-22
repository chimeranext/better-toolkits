# Design — production-planning-costing

## D1 — Location and SSOT boundary

SSOT: `toolkits/manufacturing-robotics-toolkit/skills/<slug>/SKILL.md`
(shim) plus `toolkits/manufacturing-robotics-toolkit/references/<slug>/protocol.md`
(substance), for the six slugs of this change.

`[LOG]` (logistics toolkit) consumes planning and costing by reference.
It must not create parallel MPS, MRP, forecast, job-costing, process-costing,
ABC, or break-even protocols. Inventory policies, routes, freight, and
warehouse work stay in `[LOG]`. Each protocol repeats this declaration.

## D2 — Shim shape (SSS)

Each `SKILL.md` follows the existing manufacturing style (e.g. `tps`):
YAML frontmatter with `name` and `description`, one heading, and one
instruction that names the protocol path as SSOT. The shim carries no
method. The protocol carries all substance.

## D3 — Protocol shape

Each protocol has the same sections, so a reader can audit any skill the
same way:

1. Purpose and SSOT declaration.
2. Inputs and outputs.
3. Method, step by step.
4. Formulas.
5. Worked case with a recomputation check.
6. Verification checklist and anti-patterns.
7. Sources: video id + timestamp citations, plus standard references.

## D4 — Skill map to sources

| Slug | Macro-plan source | Transcript |
|---|---|---|
| `production-plan-master` | V2, PL1#14 | `quNqb4NzBIw` |
| `production-plan-materials` | PL1#40 | `quNqb4NzBIw` (MRP explosion segment) |
| `demand-forecast-plan` | PL1#6 | `quNqb4NzBIw` (forecast segment) |
| `costing-process-orders` | PL2#10, PL2#11, PL2#31 | `GN7HsLEBn5U`, `oa2ks623BHE`, `yKw1xEHRipE` |
| `costing-allocate-abc` | PL2#36, PL2#43 | `5QqYOySDqNY`, `QBUBWzCsXYQ` |
| `costing-analyze-break-even` | PL2#6/#20/#21/#33 | none in the local set; see D6 |

## D5 — Worked cases

Each case uses small integers that close exactly (totals cross-foot: the
sum of order costs equals the sum of cost elements; transferred cost plus
ending work-in-process equals period cost; ABC indirect allocations sum to
total overhead). The evidence file records the recomputation commands.

## D6 — Known source gaps

- PL1#14, PL1#40, and PL1#6 have no transcript file in
  `/tmp/opencode/yt/subs/`. The three planning protocols therefore ground
  their claims in `quNqb4NzBIw` segments and state standard formulas as
  method, not as transcript claims.
- PL2#6/#20/#21/#33 (break-even) has no transcript in the local set. The
  break-even protocol states the standard fixed/variable method and marks
  the gap. It does not invent a timestamp.
- No protocol copies transcript prose. Citations name the idea location
  (video id + timestamp) only.
