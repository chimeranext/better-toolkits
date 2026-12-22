# Design

## Context

Verified sources (2026-12-15):

- Macro-Plan §5 Fase 9: split por dominio. foodtech = food
  production (hydroponics, phytopathology, fertilizers,
  horticultural light). greentech = environment (residues,
  certifications). Greentech has one description (puesto 14) with a
  one-line stub body ("Bandera Azul"): no toolkit yet. The planned
  `waste-manage-residues` skill was deleted on purpose: a stub
  evidences no function to build.
- Macro-Plan §10/§10.1 (40 puestos dump, depth 0 + depth 2):
  - Puesto 8 (laboratory operator, urban horticulture): body with
    text — support for climate-controlled cultivation systems,
    nutrient solutions and substrates, vegetable production, and
    solid-waste management in the laboratory; analysis and data
    capture for R&D.
  - Puesto 11 (image annotator, phytopathology CV): body with text —
    annotation and segmentation masks for ML/DL training with tools
    such as SageMaker Ground Truth, Labelbox, V7, Encord, or
    Deepen.ai, plus review/correction and data-quality metrics.
  - Puesto 13 (food-safety auditor): body cites BPM (Costa Rica
    Ministry of Health) and RTCA 67.01.31:06. Fase 9 assigns this
    skill (`foodsafety-audit-plants`) to assurance [RISK].
  - Puestos 35, 37, 39, 40: bodies empty ("VACIO (sin bloques)").
    Only the title and properties exist.
- Repo structure precedent: `toolkits/logistics-toolkit/`
  (`.claude-plugin/plugin.json`, `package.json` with the `skills`
  catalog field `{source, skills}`, `skills/<name>/SKILL.md` thin
  shims, `references/<name>/protocol.md` protocol SSOT).
- Shim precedent: `shared/skills/gwscli/SKILL.md` — frontmatter plus
  a title and one pointer paragraph to the protocol.
- SSS gate (`.github/scripts/check-sss-shims.py`): the `SKILL.md`
  body is exactly a `#` title paragraph plus one pointer paragraph
  that contains the protocol link and `(protocol SSOT)`.

Local check before this change: `grep -r foodsafety
toolkits/assurance-toolkit` returns no match. The assurance SSOT is
a plan allocation (Fase 9), not an existing skill. This change
therefore cross-references the domain owner without claiming a
skill exists there today.

## Paths touched

- `openspec/changes/add-foodtech-toolkit/` (this change)
- `toolkits/foodtech-toolkit/` (new toolkit)

No shared hooks, no existing toolkit, and no marketplace file are
touched.

## Goals / Non-Goals

**Goals:**

- A validatable new toolkit with the same catalog mechanism as the
  other toolkits (`package.json` `skills` field ↔ skill folders).
- Five copilot protocols whose bot/human boundary is explicit on
  the page: preparation by the bot, execution and judgment by a
  named human professional.
- Honest scope per skill: body evidence where the dump has text,
  title-only scope where the body is empty.

**Non-Goals:**

- A greentech toolkit or a residues skill (see Promotion below).
- A foodsafety skill of our own (assurance [RISK] owns it).
- Numeric recipes: no dose, set-point, blend proportion, or light
  level prescribed as an instruction. The responsible professional
  supplies the targets; the bot only does arithmetic on them and
  shows the work.
- Executing anything physical or diagnostic through a tool, sensor,
  or actuator integration. No such integration is in scope.

## Decisions

### D1: Split — foodtech toolkit now, greentech referential only

Fase 9 promotion criterion, copied into the README: create
`greentech-toolkit` when a greentech description exists with a
complete body (not a stub). Until then, greentech is a referential
section of `foodtech-toolkit/README.md`, and residues appear only
as a checklist line that routes to the responsible professional
(in `lab-operate-greenhouse`, where puesto 8 body text mentions
laboratory solid waste). No `waste-manage-residues` skill.

### D2: Copilot boundary is a structural element, not a disclaimer

Every protocol carries the same sections, in this order:

1. Purpose and source evidence (puesto numbers, body status).
2. "Bot may prepare" vs "Requires a human professional in planta"
   — two explicit lists.
3. Checklist, with each item tagged `[bot]` or `[human]`.
4. Limits (`SHALL NOT` list).
5. Sign-off block: professional name, credential/role, date, scope
   reviewed, signature. Unsigned output stays a draft.

Verification phrase from Fase 9, adopted verbatim in intent: each
kit produces a checklist/report that a responsible professional
reviews; without sign-off it does not "cover" anything.

### D3: SSS shape — thin shim, protocol SSOT

Per skill: `skills/<slug>/SKILL.md` (frontmatter + title + one
pointer paragraph ending with the copilot warning) and
`references/<slug>/protocol.md`. The pointer paragraph link is
`../../references/<slug>/protocol.md` and contains
`(protocol SSOT)`, per the SSS gate.

### D4: Empty-body skills declare title-only scope

Puestos 35 (fertilizer blending), 37 (phytopathology), 39
(horticultural lighting), and 40 (hydroponics) have empty bodies.
Rules for these protocols:

- Scope statement = the skill name and the puesto title only.
- An "Uncertainty" section lists what the empty body does not
  evidence: functions, tools, crops, targets, pass criteria.
- No function is invented to fill the page. Generic checklist
  fields (record what was measured, by whom, when) are shape, not
  scope: they prescribe no agronomic value.

Puesto 40 adds one cross-link: puesto 8 body does evidence nutrient
solution and substrate work, so `hydroponics-manage-nutrients`
cites puesto 8 as its body source and puesto 40 as title source.

### D5: Dataset context crosses from puesto 11 to puesto 37

`phytopathology-diagnose-crops` has no body of its own. Its one
evidence-backed input is the puesto 11 dataset work: annotated
crop-disease images and segmentation masks produced for CV training
(SageMaker Ground Truth, Labelbox, V7, Encord, Deepen.ai named in
the body). The protocol therefore covers intake of such a dataset,
annotation-guideline drafts, and QC checklists — and states that
diagnosis itself (pathogen identification, treatment decision)
stays with the agronomist. Image-only output is a hypothesis
draft, never a diagnosis.

### D6: Foodsafety is a cross-reference, assurance [RISK] is SSOT

Per Fase 9: a food-safety management system (BPM/HACCP/RTCA) is
risk/quality management, the assurance family domain. The README
carries one cross-reference paragraph naming puesto 13's evidenced
frame (BPM, RTCA 67.01.31:06) and the assurance owner. No skill,
no checklist duplication here.

### D7: Marketplace registration stays with the controller

Root `.claude-plugin/marketplace.json` is outside the claimed
paths for this task. The toolkit ships with `plugin.json` +
`package.json` at version `0.1.0`; the controller registers the
marketplace entry and any version sync. The catalog gates that
run offline (`check-skills-catalog.py`, `check-sss-shims.py`) do
not need a marketplace entry.

## Risks

- **Acting on draft numbers.** A calculation draft (nutrient mass,
  blend proportion, daily light integral) looks finished. Mitigation
  in every protocol: inputs come from the professional, the bot
  shows inputs + formula + units, the result is marked DRAFT, and
  the sign-off block is the only path to use.
- **Title-only scope creep.** Empty-body protocols can grow invented
  detail. Mitigation: D4 rules plus an explicit uncertainty
  section; reviewers can diff each protocol against the puesto
  title.
- **Confusing the domains.** Foodtech vs greentech vs assurance
  [RISK] boundaries blur in one README. Mitigation: D1/D6 — one
  referential greentech section, one foodsafety cross-reference,
  no skills for either.
