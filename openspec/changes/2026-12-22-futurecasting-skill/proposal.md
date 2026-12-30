# Change: futurecasting skill

## Why

The shared skill set has no repeatable futures-thinking method.
A venture, a product, or a studio portfolio needs a way to imagine,
structure, and stress-test future scenarios, and to turn them into
concrete skill and toolkit gaps. The method exists in the futures-thinking
literature (IDEO U, Roumiantseva, 3vectores) and in forecasting practice
(Metaculus), but it is scattered across articles and not operationalized
as a skill.

## What Changes

- Add the shared skill `futurecasting`:
  - `shared/skills/futurecasting/SKILL.md` is a thin shim. It has the
    frontmatter (`name: futurecasting`) and trigger phrases, and it
    points to the protocol.
  - `shared/references/futurecasting/protocol.md` is the complete method.
    It has inputs, outputs, and seven steps:
    1. Horizon scan (signals, trends, drivers, uncertainties; each
       entry has a confidence and a source).
    2. Cone of plausibility (possible / plausible / probable /
       preferable, with the separating assumptions).
    3. Scenario axes (2x2 from the two highest impact x uncertainty
       drivers; a name and a narrative per quadrant).
    4. Backcasting (milestones and the capabilities per milestone).
    5. Design-thinking bridge ("the fourth way": divergence, then
       convergence, then tests).
    6. Forecast tracking (falsifiable questions with a resolution date
       and criteria, Metaculus style).
    7. Output artifact (`futurecast.md` per run: scenarios,
       implications, ranked capability gaps, indicators to watch).
- Add the spec delta `specs/shared/spec.md` for the shared skill set.

## Impact

- New files only. No existing skill changes behavior.
- Affected spec: `shared`.
- The method needs web access for source reading. If a source is
  unreachable, the protocol records it as a gap and continues.
- The change folder also has `SOURCES.md`. It records the sources that were
  read and not read for this draft, as evidence.
