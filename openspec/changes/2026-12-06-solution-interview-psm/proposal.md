# Proposal — business-model-toolkit/solution-interview-psm

**Change:** `2026-12-06-solution-interview-psm`
**Domain:** `area:toolkit` · `toolkit:business-model`
**Status:** Proposed
**Date:** 2026-12-06

## What we will build

Update the **Solution Interview template** in `business-model-toolkit` so the pricing
section implements the complete **Van Westendorp Price Sensitivity Meter (PSM)**.

The current template has only 2 anchors:

- "¿Hay un precio al que diría 'esto es tan barato que dudo de la calidad'?"
- "¿Hay un precio al que diría 'esto es demasiado caro'?"

We will replace them with the 4 canonical PSM questions (P1–P4), add a reference-unit
definition step, and add a short analysis note on how to read the four curves.

## For whom

- Product / business-model teams running solution interviews from the toolkit.
- Interviewers who need the full PSM to find the optimal price point and the acceptable
  price range.

## Why now

- The template claims pricing validation but only implements half of PSM.
- Two anchors are not enough to compute either **OPP** (optimal price point) or the
  **acceptable price range**.

## Success criteria

- [ ] Template's "Preguntas de Precio (Pricing)" section includes the 4 PSM questions.
- [ ] A reference-unit step precedes the questions (currency or fee % anchor).
- [ ] A short analysis note explains P1∩P2 → OPP and P3∩P4 → acceptable range.
- [ ] The 3 price-model options and the preference question are preserved unchanged.
- [ ] File style is preserved: HTML `<details>/<summary>`, `₡____`/`%____` fields,
      Spanish tone.

## Out of scope

- Any change to other sections of the template.
- Changes to other toolkits or to `packages/stellar`/`contracts`.
