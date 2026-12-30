# Evidence — SSS remediation of the 229 baselined skills

Branch `fix/sss-229-remediation`, worktree
`.agents/worktrees/sss-remediation-229`, created from
`origin/feat/web3-quant-scaffold` at `74f56026` (PR #214 head, gate +
baseline). Local commits only; no push, no PR, no merge.

## Gate logic audit (before any write)

Gate: `.github/scripts/check-sss-shims.py`, `check_skill()` requires
(1) `toolkits/<tk>/references/<skill_id>/protocol.md` exists,
(2) first `protocol.md` link in `SKILL.md` resolves to it,
(3) body is exactly 2 paragraphs: `#` title + pointer containing
`(protocol SSOT)` and that link. Baseline file had 229 entries,
513 skills scanned, gate exit 0 (all grandfathered).

Pre-flight findings over the 229 baselined skills:

- Protocol collisions (two skills → same expected protocol): none.
- Skills with >1 distinct resolved `protocol.md` pointer: none
  (161 with no link, 68 with exactly 1).
- Frontmatter failing the gate regex `^---\n.*?\n---\n`: none.
  Frontmatter failing YAML parsing: 2 (see Blockers).
- Title paragraph not first: 4 skills (`alt-distribution`,
  `code-push`, `launch-plan`, `pre-launch-checklist`) start with a
  `<!-- TODO ... -->` comment paragraph, title is paragraph 2.
- Title paragraph with a second line: 11 make-no-mistakes opsx stubs
  (`apply`, `archive`, `bulk-archive`, `continue`, `ff`, `new`,
  `onboard`, `propose`, `sync`, `update`, `verify`).
- Exact canonical pointer paragraph (see Script rules): only 2
  (`assurance-toolkit:github-app-setup`,
  `make-no-mistakes-toolkit:subagents-opencode`).
- `bad-protocol-link` 13 = 11 with href `../references/...` instead
  of `../../references/...` (protocol exists at the expected path)
  + 2 alias skills pointing at a different existing protocol
  (`landing-page-design` → `references/landing-page/protocol.md`;
  `project-plan/authoring` →
  `references/software-project-management-plan-authoring-ieee16326/protocol.md`).
  A third alias shape, `software-project-management-plan/audit`,
  links `protocol-audit.md`, which the gate regex does not match
  (`missing-protocol-link`).

Reasons at baseline creation (recomputed with the gate functions):
`body-shape` 225, `missing-protocol-link` 161, `missing-protocol`
160, `bad-protocol-link` 13. After remediation: `bad-protocol-link` 2,
`body-shape` 1, all other reasons 0 (the 2 blocked skills below).

## Script (deterministic, outside the repo)

`/tmp/opencode/sss-remediate.py`. Worklist = baseline entries.
Per skill it computes the full new `SKILL.md` and protocol content in
memory first, then (apply mode) writes protocol before shim.

Rules implemented:

- Protocol target exactly as `check_skill()`: `toolkits/<tk>/references/<skill_id>/protocol.md`.
- Migrated paragraphs, in original order: pre-title paragraphs,
  title-paragraph remainder lines (11 stubs), and every paragraph
  after the title except an existing canonical pointer paragraph.
  Canonical = whitespace-normalized paragraph exactly equal to
  `Read and follow [\`references/<skill_id>/protocol.md\`](<correct href>) (protocol SSOT).`
  with the correct relative href. Any other pointer paragraph
  (wrong href, extra sentences) is migrated verbatim, never dropped.
- New protocol: `# <skill_id> — protocol` header + migrated paragraphs.
  Existing protocol: append under `## Migrated from SKILL.md (SSS remediation)`
  only paragraphs not already present (exact stripped match).
- Shim: frontmatter bytes copied unchanged, then existing title line,
  blank line, one pointer paragraph
  `Read and follow [`references/<skill_id>/protocol.md`](<href>) (protocol SSOT). Scope: <scope>`.
  Href ups = `1 + len(skill_id.split("/"))` (`../../` flat,
  `../../../` family), mirroring compliant family shims.
- Scope: first sentence of the first migrated paragraph that yields
  a sentence, skipping HTML-comment-only, heading-only, pure-link and
  pointer paragraphs; markdown links reduced to their text; truncated
  at a word boundary to ≤160 chars. Fallback when no migrated
  paragraph qualifies: first sentence of the YAML `description`
  (used by 3 skills: `ishikawa`, `parallel-subagents`,
  `verify-evidence`). Sources: migrated 224, description 3,
  skill-id fallback 0.
- Skips recorded, skill untouched: protocol collision, multiple
  distinct protocol pointers, gate-regex frontmatter missing,
  YAML-unparseable frontmatter, missing title, per-skill exception.

Dry-run (before writing, reviewed):

```
python3 /tmp/opencode/sss-remediate.py --root . --dry-run --summary-json /tmp/opencode/sss-dryrun.json
exit: 0
SUMMARY worklist=229 planned=227 skipped=2 migrated_paras=5123 appended=5122 deduped=1 exempt=2 create_protocol=160 existing_protocol=67
```

Deduped 1: `fractional-cto-toolkit:project-takeover` heading
`## Out of scope` already present in its protocol. Exempt canonical
2: the two skills named above. No-baseline-entry-missing, no errors.

Apply (same command with `--apply`): exit 0, `APPLIED 227 skills
(2 skipped, left baselined)`. Files: 227 `SKILL.md` rewritten,
160 protocols created, 67 protocols appended.

By-toolkit planned counts: 3d-graphics-cad 13, app-gtm-release 18,
assurance 24, atomic-design 2, business-model 10, digital-nomad 1,
fractional-cto 19, game-theory-mechanics 4, hide-and-seek 35,
instructional-design 22, logistics 3, make-no-mistakes 36,
malware-analysis 7, manufacturing-robotics 13, revenue-growth 14,
schematics-pcb-design 2, startup-lifecycle 1, ui-patterns 1,
venture-studio 2. Total 227.

## Blockers (grouped, left baselined)

Group `frontmatter-unparseable` (YAML), 2 skills, stopping condition
applied (frontmatter must stay byte-identical, so the quoting defect
cannot be fixed inside this change):

- `make-no-mistakes-toolkit:subagents-claude` — `bad-protocol-link`
- `make-no-mistakes-toolkit:subagents-cursor` — `bad-protocol-link`, `body-shape`

Both descriptions are unquoted plain scalars containing `: `
(`agnostic pattern: controller + ...`), so `yaml.safe_load` fails
with `mapping values are not allowed here`; `validate-skills.py`
reports the identical error before and after this change.
Unblock path: quote both `description:` values, then migrate
(trivial: title + pointer; cursor has one extra paragraph).
No other blocker groups occurred (0 collisions, 0 multiple pointers,
0 script errors).

## Verification (exact commands and exits)

All run in the worktree root on the final tree unless noted:

| Command | Exit | Output |
| --- | --- | --- |
| `python3 .github/scripts/check-sss-shims.py --write-baseline` | 0 | `baseline written (2 entries, 513 skills scanned)` |
| `python3 .github/scripts/check-sss-shims.py` (after regen) | 0 | `513 skills, 0 new, 2 baselined, 0 stale … OK` |
| `python3 .github/scripts/test-check-sss-shims.py` | 0 | 5 PASS, `OK (0 failure(s))` |
| `python3 .github/scripts/check-skills-catalog.py` | 0 | `skills catalog OK (24 units)` |

Gate with the old baseline right after apply (before regen) also
exited 0: `0 new, 2 baselined, 227 stale fixable`.

`validate-skills.py` per touched toolkit root
(`python3 toolkits/make-no-mistakes-toolkit/scripts/validate-skills.py toolkits/<tk>/skills`):
exit 0 for 17 toolkits (3d-graphics-cad 13, app-gtm-release 18,
assurance 24, atomic-design 2, business-model 10, digital-nomad 1,
game-theory-mechanics 4, hide-and-seek 35, instructional-design 22,
logistics 3, malware-analysis 7, manufacturing-robotics 13,
revenue-growth 14, schematics-pcb-design 2, startup-lifecycle 1,
ui-patterns 1, venture-studio 22 skills validated).
Exit 1 for 2 toolkits, both pre-existing and unchanged by this work:

- `make-no-mistakes-toolkit`: 2 problems / 41 skills — the 2 blocked
  skills above (identical output at base commit before changes).
- `fractional-cto-toolkit`: 3 problems / 103 skills —
  `grc/tprm`, `handover-architecture-to-principal`,
  `handover-grc-to-cco` (YAML errors in skills this change does not
  touch; verified identical exit 1 at base `74f56026` in the sibling
  `web3-quant-scaffold` worktree).

Pre-commit hooks passed on every commit (marketplace sync, profile
sync, code smells, skills catalog, SSS shims; commit-msg STE prose
gate checked for all 21 subjects, exit 0 each).

## Content-preservation audit

Method: paragraphs = non-empty chunks split on blank lines
(`\n\s*\n`, stripped). Per touched skill: before = `SKILL.md` body
paragraphs (gate frontmatter regex body) + protocol paragraphs
(whole file; 0 if absent), read from base `74f56026` via
`git show HEAD:<path>` equivalents; after = same count on disk.
Result: before total 7036, after total 7498 (+462; new protocol
headers 160 + migrated headings 67 + shim pointer/title accounting),
per-skill after ≥ before for all 227, regressions 0.

Frontmatter byte-identity: frontmatter block (up to and including
the closing `---\n`) compared base vs after for all 227 rewritten
shims: identical, 0 mismatches.

Verbatim check: every paragraph the script migrated (recomputed
from base with the same rules; exempt canonical pointers excluded)
is present verbatim as a paragraph in the after protocol:
5122 appended, 0 misses. The 2 exempt canonical pointers are
reproduced as the new shim pointer (same link target).

## Commits (local only, CLG by toolkit)

- `4c790a85` docs(openspec): add SSS remediation change
- `46674e62` fix(3d-graphics-cad-toolkit): migrate skill bodies to protocols (SSS)
- `0e749b11` fix(app-gtm-release-toolkit): migrate skill bodies to protocols (SSS)
- `c2fc9e9e` fix(assurance-toolkit): migrate skill bodies to protocols (SSS)
- `9e78eaf6` fix(atomic-design-toolkit): migrate skill bodies to protocols (SSS)
- `5ce3123e` fix(business-model-toolkit): migrate skill bodies to protocols (SSS)
- `5d3dc65e` fix(digital-nomad-toolkit): migrate skill bodies to protocols (SSS)
- `fbf430b4` fix(fractional-cto-toolkit): migrate skill bodies to protocols (SSS)
- `0a0c9b7e` fix(game-theory-mechanics-toolkit): migrate skill bodies to protocols (SSS)
- `667ea358` fix(hide-and-seek-toolkit): migrate skill bodies to protocols (SSS)
- `1ff7f2bb` fix(instructional-design-toolkit): migrate skill bodies to protocols (SSS)
- `b3bc0c8d` fix(logistics-toolkit): migrate skill bodies to protocols (SSS)
- `aebd0767` fix(make-no-mistakes-toolkit): migrate skill bodies to protocols (SSS)
- `1dbdda60` fix(malware-analysis-toolkit): migrate skill bodies to protocols (SSS)
- `16d8c33f` fix(manufacturing-robotics-toolkit): migrate skill bodies to protocols (SSS)
- `a589955e` fix(revenue-growth-toolkit): migrate skill bodies to protocols (SSS)
- `f2160ef7` fix(schematics-pcb-design-toolkit): migrate skill bodies to protocols (SSS)
- `0f210cbc` fix(startup-lifecycle-toolkit): migrate skill bodies to protocols (SSS)
- `1112b301` fix(ui-patterns-toolkit): migrate skill bodies to protocols (SSS)
- `b8f5dbc1` fix(venture-studio-toolkit): migrate skill bodies to protocols (SSS)
- final group: `fix(gates): regenerate SSS shim baseline after remediation`
  (baseline 229 → 2 entries, this evidence file, tasks checked).

## Uncertainties

- Alias skills (`business-model-toolkit:landing-page-design`,
  `fractional-cto-toolkit:project-plan/authoring`,
  `fractional-cto-toolkit:project-plan/audit`,
  `fractional-cto-toolkit:software-project-management-plan/audit`):
  the gate expects the nested protocol path, so a protocol file was
  created there holding the migrated alias paragraphs; the original
  SSOT files they pointed to (`references/landing-page/protocol.md`,
  `references/software-project-management-plan-authoring-ieee16326/protocol.md`,
  `references/software-project-management-plan/protocol-audit.md`)
  are untouched and still reachable from the migrated text. Readers
  now go shim → gate-expected protocol → original SSOT.
- Migrated paragraphs keep their original relative links verbatim.
  Most resolve identically from the protocol directory (same depth
  under the toolkit); the 11 wrong-href (`../references/...`)
  pointer paragraphs stay wrong inside the migrated text but sit
  under the Migrated heading and are superseded by the corrected
  shim pointer. The gate only checks the shim.
- Scope sentences are a deterministic heuristic (see Script rules);
  a few are generic (e.g. `You are a senior engineering lead.`,
  `English ASD-STE100 skill body.`, hide-and-seek `Scope/safety: …`
  prefix retained). Cosmetic only; the gate does not read Scope.
- Baseline target was 0; the reachable floor under the stated
  stopping rules is 2 (the YAML-blocked pair). Fixing their
  frontmatter quoting is a one-line follow-up outside the
  byte-identical rule, after which both migrate trivially.
- The final commit hash is not listed above (a commit cannot contain
  its own hash); it is reported to the controller with this branch.

## Controller follow-up (post-subagent)

- Quoted both blocked descriptions as folded block scalars (`description: >`).
  YAML parses again. Migrated both skills with the same deterministic script.
- Baseline regenerated at 0 entries. Gate: 513 skills, 0 violations.
- Branch rebased onto `origin/dev` after PR #214 merged. Gate, catalog,
  and make-no-mistakes validation re-verified green post-rebase.
