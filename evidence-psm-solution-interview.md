# Evidence — PSM (Van Westendorp) solution interview template

**Change:** `2026-12-06-solution-interview-psm`
**Branch:** `docs/psm-solution-interview-template`

## What changed

Edited `toolkits/business-model-toolkit/assets/templates/entrevista-solucion.md`.

- Replaced the 2 partial anchors with the **4 canonical Van Westendorp PSM questions**
  (P1–P4).
- Added a **reference-unit step** before the questions (`₡____`, `$____` or `%____`).
- Added an **analysis note** after the questions: P1∩P2 → OPP; P3∩P4 → acceptable range.
- Preserved the 3 price-model options and the preference question unchanged.

## Diff (template)

The relevant diff is shown below (truncated to the affected hunk):

```diff
+> **Unidad de referencia:** defina primero la unidad numérica de las respuestas — puede ser
+> en `₡____` (colones / moneda nacional), `$____` o `%____` (porcentaje de fee), según el
+> contexto del proyecto. Use la misma unidad para las cuatro preguntas del Price Sensitivity
+> Meter (PSM) de Van Westendorp.
+
+<details>
+<summary><strong>P1 — ¿A qué precio considerarías que es TAN CARO que NO lo comprarías?</strong> <em>Respuesta corta</em></summary>
+
+₡_______________
+</details>
+
 <details>
-<summary><strong>¿Hay un precio al que diría "esto es tan barato que dudo de la calidad"?</strong> <em>Respuesta corta</em></summary>
+<summary><strong>P2 — ¿A qué precio considerarías que es TAN BARATO que dudarías de la calidad?</strong> <em>Respuesta corta</em></summary>
 
 ₡_______________
 </details>
 
 <details>
-<summary><strong>¿Hay un precio al que diría "esto es demasiado caro"?</strong> <em>Respuesta corta</em></summary>
+<summary><strong>P3 — ¿A qué precio empezaría a ser CARO pero AÚN lo comprarías?</strong> <em>Respuesta corta</em></summary>
 
 ₡_______________
 </details>
 
+<details>
+<summary><strong>P4 — ¿A qué precio lo considerarías una GANGA (muy buen precio)?</strong> <em>Respuesta corta</em></summary>
+
+₡_______________
+</details>
+
+> **Nota de análisis (después de recopilar datos):**
+> - La intersección de las curvas de **P1** y **P2** marca el **punto de precio óptimo (OPP)**.
+> - La intersección de las curvas de **P3** y **P4** delimita el **rango de precios aceptable**.
```

## Verification

- **OpenSpec validate:** `openspec validate 2026-12-06-solution-interview-psm` → exit 0,
  "Change '2026-12-06-solution-interview-psm' is valid".
- **Template well-formed:** manually reviewed the section; all `<details>/<summary>` blocks
  are balanced and the added blockquotes/fields match the existing style (Spanish tone,
  `₡____` fields).
- **Markdown lint:** no dedicated markdown lint script/CLI is available in the repo
  (checked `package.json` scripts and `node_modules/.bin`), so no automated markdown lint
  ran; structure confirmed by inspection.

## Files

- `toolkits/business-model-toolkit/assets/templates/entrevista-solucion.md`
- `openspec/changes/2026-12-06-solution-interview-psm/` (proposal, design, specs, tasks,
  `.openspec.yaml`)
