# Design — business-model-toolkit/solution-interview-psm

**Change:** `2026-12-06-solution-interview-psm`
**Domain:** `area:toolkit` · `toolkit:business-model`
**Status:** Proposed

## Problem

The Solution Interview template (`toolkits/business-model-toolkit/assets/templates/entrevista-solucion.md`)
scopes pricing validation with a limited set of anchors. It asks "Is it affordable?" and
then only captures two extremes: "too cheap to trust" and "too expensive". This is a partial,
not a full, Van Westendorp implementation, so teams cannot derive the optimal price point
(OPP) or the acceptable price range.

## Decision

### D1 — Replace the 2 anchors with the 4 PSM questions

Replace the two `<details>` blocks with four questions P1–P4:

1. **P1** — "¿A qué precio considerarías que es TAN CARO que NO lo comprarías?"
2. **P2** — "¿A qué precio considerarías que es TAN BARATO que dudarías de la calidad?"
3. **P3** — "¿A qué precio empezaría a ser CARO pero AÚN lo comprarías?"
4. **P4** — "¿A qué precio lo considerarías una GANGA (muy buen precio)?"

Each keeps the `<details>/<summary>` shell and a short-answer field.

### D2 — Add a reference-unit step

Before the questions, add a sentence that defines the reference unit for the numbers
(e.g. `₡____` for the national currency or `%____` for a fee percentage). The interviewer
fills this in once so all four answers use the same unit.

### D3 — Add an analysis note

After the questions, add a short note (in the existing blockquote style) explaining:

- Intersection of the P1 and P2 curves → **optimal price point (OPP)**.
- Intersection of the P3 and P4 curves → **acceptable price range**.

### D4 — Preserve the price-model options

Keep the three `[Opción de precio N]` "Is it affordable?" lines and the "¿Cuál modelo de
precio prefiere?" `<details>` block exactly as they are—they are contextual and out of
scope for this change.

## Risks

| Risk | Mitigation |
|------|------------|
| Interviewers omit the reference unit | Add the reference-unit step before the questions |
| Analysis note ignored | Keep it short, inside a blockquote, right after the questions |
| Losing existing style | Copy existing `<details>`/`₡____` patterns and Spanish tone |
