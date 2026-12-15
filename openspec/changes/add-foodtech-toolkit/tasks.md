# Tasks — add-foodtech-toolkit

Change slug for commit messages: `add-foodtech-toolkit`. Base:
`origin/dev`. No root `marketplace.json` change in this change
(controller step). No push from the implementing worktree.

## 1. OpenSpec change (proposal/design/tasks/specs first)

- [ ] 1.1 Write `proposal.md`, `design.md`, `tasks.md`, `.openspec.yaml`,
  and `specs/foodtech-copilot-protocols/spec.md`
- [ ] 1.2 Run `openspec validate add-foodtech-toolkit --strict`

## 2. Toolkit scaffold

- [ ] 2.1 Write `toolkits/foodtech-toolkit/.claude-plugin/plugin.json`
  (name `foodtech-toolkit`, version `0.1.0`)
- [ ] 2.2 Write `toolkits/foodtech-toolkit/package.json` (name
  `@chimeranext/foodtech-toolkit`, version `0.1.0`, `skills` catalog
  with the five slugs)
- [ ] 2.3 Write `toolkits/foodtech-toolkit/README.md` (copilot scope,
  foodtech/greentech split + promotion criterion, foodsafety
  cross-reference to assurance [RISK], skill table by puesto)

## 3. Protocols and shims (protocol first, then shim)

- [ ] 3.1 `hydroponics-manage-nutrients`: protocol (puestos 8/40) + shim
- [ ] 3.2 `phytopathology-diagnose-crops`: protocol (puesto 37 +
  puesto 11 dataset context) + shim
- [ ] 3.3 `fertilizer-formulate-blends`: protocol (puesto 35, empty
  body, title scope) + shim
- [ ] 3.4 `lighting-design-horticulture`: protocol (puesto 39, empty
  body, title scope) + shim
- [ ] 3.5 `lab-operate-greenhouse`: protocol (puesto 8, physical
  operation assisted by checklists) + shim

## 4. Verify

- [ ] 4.1 `python3 .github/scripts/check-skills-catalog.py` passes
- [ ] 4.2 `python3 .github/scripts/check-sss-shims.py` passes with no
  new violation
- [ ] 4.3 Grep proof: no protocol prescribes a numeric agronomic
  target as an instruction; every protocol has bot/human sections,
  `[bot]`/`[human]` checklist tags, limits, uncertainty, and a
  sign-off block
- [ ] 4.4 Grep proof: no `foodsafety-audit-plants` skill folder and
  no residues/greentech skill folder under the new toolkit
- [ ] 4.5 Validate every commit message with
  `prose_gate.py commit-msg` before committing; stage only claimed
  paths (never `git add -A`)

## 5. Evidence and close

- [ ] 5.1 Write `evidence/evidence-foodtech.md` (files, commands +
  results, verification, uncertainties including empty bodies)
- [ ] 5.2 Delete `subordinate-foodtech.md` before the last commit;
  commit in logical groups; do not push
