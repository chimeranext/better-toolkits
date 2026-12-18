# Evidence — add-foodtech-toolkit (Wave 2-H)

Implementer: single direct implementer, no subagents (per contract).
Worktree: `.agents/worktrees/foodtech`, branch `feat/foodtech-toolkit`,
base `origin/dev` @ `39e7cbc8`. **Not pushed.**

## Commits

| Commit | Group |
|---|---|
| `f639976a` | `docs(openspec): add foodtech toolkit change proposal` — `.openspec.yaml`, proposal, design, tasks, spec |
| `4501f4af` | `feat(foodtech-toolkit): add copilot toolkit scaffold and protocols` — plugin.json, package.json, README, 5 protocols, 5 shims |
| (this commit) | `docs(foodtech-toolkit): add scaffold evidence` — this file + tasks checkboxes; `subordinate-foodtech.md` deleted before this commit, never committed |

Process note (executed, not hidden): the first attempt to commit
the OpenSpec group alone failed the pre-commit catalog hook
(`foodtech-toolkit: NO package.json`) because an empty toolkit
directory existed on disk. Resolution: removed the empty
directories, committed OpenSpec alone (hook passed), then landed
scaffold + all five skills in one atomic toolkit commit so the
catalog hook passes at every commit. No hook was bypassed.

## Files created (claimed paths only)

OpenSpec (`openspec/changes/add-foodtech-toolkit/`):

- `.openspec.yaml`, `proposal.md`, `design.md`, `tasks.md`
- `specs/foodtech-copilot-protocols/spec.md`
- `evidence/evidence-foodtech.md` (this file)

Toolkit (`toolkits/foodtech-toolkit/`):

- `.claude-plugin/plugin.json` — name `foodtech-toolkit`, version `0.1.0`
- `package.json` — name `@chimeranext/foodtech-toolkit`, version
  `0.1.0`, `skills` catalog `{source: chimeranext/better-toolkits,
  skills: [fertilizer-formulate-blends,
  hydroponics-manage-nutrients, lab-operate-greenhouse,
  lighting-design-horticulture, phytopathology-diagnose-crops]}`
- `README.md` — copilot scope, foodtech/greentech split +
  greentech promotion criterion, foodsafety cross-reference to
  assurance [RISK], skill table by puesto
- `references/<slug>/protocol.md` × 5, `skills/<slug>/SKILL.md` × 5
  (thin shims: frontmatter + title + one pointer paragraph with
  `(protocol SSOT)` and the copilot/human sentence)

Not touched: root `.claude-plugin/marketplace.json` (controller
step), any existing toolkit, shared skills, hooks, MCP servers.

## Source reading (before writing)

- Contract: `subordinate-foodtech.md` (read in full, lines 1–46).
- `~/Escritorio/MACRO-PLAN-puestos-bots-y-toolkits.md`: §5 Fase 9
  (split foodtech/greentech, deleted residues skill, promotion
  criterion, salidas a assurance/MFG), §3 verdicts, §10 summary
  table + per-puesto detail, §10.1 full bodies for puestos
  8, 11, 13, 35, 37, 39, 40.
- Precedents: `toolkits/logistics-toolkit/` (plugin.json,
  package.json catalog, README, skills/+references/ layout),
  `shared/skills/gwscli/SKILL.md` (minimal shim),
  `openspec/changes/add-gwscli-shared-skills/` and
  `openspec/changes/media-buyer-toolkit/` (change shape),
  `toolkits/app-gtm-release-toolkit/package.json` (scoped
  `@chimeranext/` name precedent).

## Commands run + results

| Command | Result |
|---|---|
| `git status` / `git log --oneline -5` (start) | Branch `feat/foodtech-toolkit` at `39e7cbc8`, clean tree |
| `openspec validate add-foodtech-toolkit --strict` | `Change 'add-foodtech-toolkit' is valid` (exit 0), run after OpenSpec write and again at close |
| `python3 .github/scripts/check-skills-catalog.py` | Baseline before scaffold: `skills catalog OK (25 units)`. After toolkit: `skills catalog OK (26 units)` (exit 0) |
| `python3 .github/scripts/check-sss-shims.py` | Before: `562 skills, 0 new violation(s)`. After: `567 skills, 0 new violation(s)` (exit 0) |
| `python3 .github/scripts/check-prose-standards.py` | `39 files, 0 file(s) over baseline` (exit 0) at close |
| `python3 -m json.tool` on both JSON files | Both parse (exit 0) |
| `prose_gate.py commit-msg <msg>` per commit | Exit 0 for all three commit messages, checked before each commit |
| Pre-commit hooks on each commit | All passed (marketplace sync, MCP status, profile sync, code smells, catalog, SSS, prose standards; post-commit advisory passed). One expected failure + fix recorded above |
| `grep -rn foodsafety toolkits/assurance-toolkit` | **No matches** — assurance holds no foodsafety skill today; README/design state the Fase 9 ownership allocation without claiming an existing skill |
| `git diff --stat origin/dev..HEAD` | Only claimed paths under `openspec/changes/add-foodtech-toolkit/` and `toolkits/foodtech-toolkit/` |

## Verification executed

- **Catalog:** 25 → 26 units; the five catalog names resolve to
  the five skill folders (gate exit 0).
- **SSS shims:** 562 → 567 skills, 0 new violations; each shim is
  frontmatter + title + one pointer paragraph containing the
  protocol link and `(protocol SSOT)`.
- **Protocol structure (grep proof, per protocol):** each of the
  5 protocols contains `Bot may prepare`, `Requires a human`,
  `## Limits`, `## Uncertainty`, `## Sign-off`, and `[bot]` /
  `[human]` checklist tags (counts: hydroponics 3/4,
  phytopathology 4/4, fertilizer 3/4, lighting 2/5, lab 3/6).
- **No numeric targets (grep proof):** a digit scan over all five
  protocols returns only puesto numbers, §10.1 references,
  checklist numbering, and the tool name `V7` (puesto 11). No
  dose, concentration, set-point, proportion, photoperiod, or
  light level is prescribed anywhere.
- **Boundary proof (folders):** `skills/` holds exactly the five
  claimed slugs. No `foodsafety-audit-plants` folder, no
  residues/greentech skill folder.
- **Advisory prose gate (honest residual):**
  `prose_gate.py markdown` exits 0 on all five shims (after
  removing their semicolons), but exits 2 on README (13 findings)
  and protocols (3–11 findings each: long sentences, semicolons,
  synonym rotation). This gate is **not** a commit hook for
  markdown here — pre-commit enforces `commit-msg` + the
  engineering-standards baseline only — and existing files fail
  it the same way (verified: logistics protocol exits 2 with 2
  findings). Recorded as residual debt, not hidden; the enforced
  `commit-msg` gate passes for every commit.
- **No push:** branch stays local; `origin/dev..HEAD` shows the
  three commits ahead, nothing pushed.

## Uncertainties (empty bodies included)

- **Puesto 35 (fertilizer): body empty.** Scope is title-only
  (chemical engineer, fertilizer emphasis). Crops, materials,
  legal regime, instruments, pass criteria: all unevidenced.
  Protocol invents none; each item is a form field for the
  professional.
- **Puesto 39 (lighting): body empty.** Title-only scope (optical/
  lighting engineer, indoor horticulture). Fixtures, spectra,
  controls, norms: unevidenced, excluded.
- **Puesto 37 (phytopathology): body empty.** Title-only scope
  (phytopathology + phenotyping). Puesto 11 body contributes only
  dataset/annotation context (SageMaker Ground Truth, Labelbox,
  V7, Encord, Deepen.ai; masks; QC). Diagnosis itself has no
  source body and stays with the agronomist.
- **Puesto 40 (hydroponics): body empty.** Title-only; function
  source is puesto 8 body (CEA support, nutrient solutions,
  substrates, vegetable production, R&D data capture), which
  evidences help/assist level, not solo execution.
- **Puesto 8 residues:** body mentions laboratory solid-waste
  management, but Fase 9 deleted the standalone residues skill
  (puesto 14 is a stub). Only a `[human]` routing line exists in
  `lab-operate-greenhouse`; no greentech coverage is claimed.
- **Foodsafety SSOT:** Fase 9 assigns `foodsafety-audit-plants`
  to assurance [RISK] (puesto 13 frame: BPM, RTCA 67.01.31:06),
  but a repo grep at scaffold time finds **no existing foodsafety
  skill** in assurance-toolkit. README states the allocation
  honestly. The controller/assurance owner must confirm or create
  that SSOT; this toolkit only cross-references it.
- **Marketplace:** root registration and version sync are the
  controller's step (out of claimed paths). Until then the
  toolkit is catalog-valid on disk but not marketplace-listed.
- **No field validation:** protocols were verified structurally
  (gates + grep), never exercised with a real grower, chemist, or
  agronomist. Sign-off blocks are templates. First real use must
  be reviewed by the owning professional before any draft is
  acted on.
