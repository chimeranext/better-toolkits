# Foodtech Toolkit

[![Version](https://img.shields.io/badge/version-0.1.0-blue)](.claude-plugin/plugin.json) [![License: BSL-1.1](https://img.shields.io/badge/license-BSL--1.1-important)](LICENSE)

Food production copilot toolkit: **referential protocols only**.
The bot prepares checklists, calculation drafts, and record
templates. A named human professional in the plant, the field, or
the laboratory executes, verifies, and signs off. No skill in this
toolkit prepares a nutrient solution, diagnoses a crop, mixes a
fertilizer blend, installs a light, or operates a greenhouse.
Unsigned output is a draft; it does not cover, approve, or
authorize any act.

## Domain split: foodtech vs greentech vs foodsafety

- **foodtech** (this toolkit) — food production: hydroponics and
  nutrient solutions, phytopathology, fertilizer blends,
  horticultural lighting, greenhouse laboratory operation.
- **greentech** (referential section only, no toolkit yet) —
  environment: residues and certifications. The residues skill
  (`waste-manage-residues`) was deleted on purpose in Macro-Plan
  Fase 9: its only source description (puesto 14) is a one-line
  stub, so there is no function to build. Residue handling appears
  in this toolkit only as a checklist line inside
  `lab-operate-greenhouse`, routed to the responsible professional.
  **Promotion criterion:** create `greentech-toolkit` when a
  greentech description exists with a complete body (not a stub).
- **foodsafety** — SSOT in `assurance-toolkit` [RISK]. A food
  safety management system (BPM, HACCP, RTCA frame; puesto 13) is
  risk and quality management, so this toolkit holds a
  cross-reference only and **no** `foodsafety-audit-plants` skill.
  Note: at scaffold time the assurance toolkit holds no
  foodsafety skill yet; the ownership is the Fase 9 allocation,
  not an existing skill to invoke.

## Skills

| Skill | Puestos | What the bot may prepare | What requires a human professional |
|---|---|---|---|
| `hydroponics-manage-nutrients` | 8 (body), 40 (title) | Nutrient/substrate record templates, measurement logs, calculation drafts from professional-supplied inputs | Prepare and apply solutions, dose and adjust, calibrate instruments, decide crop actions in planta |
| `phytopathology-diagnose-crops` | 37 (title; empty body), 11 (dataset) | Case intake forms, image/dataset inventories, annotation-guideline and QC drafts, hypothesis drafts | Sample in field/lab, confirm the diagnosis, validate labels, decide any treatment |
| `fertilizer-formulate-blends` | 35 (title; empty body) | Input sheets, mass-balance calculation drafts with inputs shown, comparison tables | Choose sources, verify compatibility and safety, approve the formula, mix and apply |
| `lighting-design-horticulture` | 39 (title; empty body) | Lighting inventory templates, calculation drafts (geometry, photoperiod inputs), option tables | Optical and electrical design decisions, installation, in-situ measurement, crop-response decisions |
| `lab-operate-greenhouse` | 8 (body) | Operation checklists, task-sequence drafts, observation logs, deviation escalation drafts | Physically operate the laboratory/greenhouse, handle plants, substrates, and solutions, keep the site safe |

Every protocol (`references/<slug>/protocol.md`) carries the same
structure: source evidence with body status, an explicit
bot/human boundary, a checklist tagged `[bot]`/`[human]`, limits,
an uncertainty section, and a professional sign-off block. No
protocol prescribes a numeric agronomic target (dose, set-point,
blend proportion, light level) as an instruction; numbers enter
only as professional-supplied inputs to a marked draft calculation.

Empty-body honesty: puestos 35, 37, 39, and 40 have empty bodies
in the Macro-Plan §10.1 dump. Their protocols declare title-only
scope and list what the source does not evidence. They invent no
functions, tools, crops, or pass criteria.

## Layout

- `skills/<slug>/SKILL.md` — thin shim per skill (protocol pointer)
- `references/<slug>/protocol.md` — protocol SSOT per skill
- `.claude-plugin/plugin.json` — plugin identity + version `0.1.0`
- `package.json` — `@chimeranext/foodtech-toolkit`, `skills` catalog

Root marketplace registration is a controller step, outside this
scaffold.
