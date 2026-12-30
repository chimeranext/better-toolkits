# Evidence — add-saas-ops-toolkit

## Contract and scope

- Contract: `subordinate-saas-ops.md` in the worktree root.
- Worktree: `.agents/worktrees/saas-ops`.
- Branch: `feat/saas-crm-skills`.
- Base: `origin/dev` at `39e7cbc8`.
- Push: none. This change stops at local commits.
- Subagents: none. One implementer ran all steps.

Claimed paths only were staged. The claimed paths are the OpenSpec
change folder and the new toolkit folder. No file in
`toolkits/revenue-growth-toolkit/` changed. The root
`.claude-plugin/marketplace.json` did not change.

## Files created

OpenSpec change (5 files):

- `openspec/changes/add-saas-ops-toolkit/.openspec.yaml`
- `openspec/changes/add-saas-ops-toolkit/proposal.md`
- `openspec/changes/add-saas-ops-toolkit/design.md`
- `openspec/changes/add-saas-ops-toolkit/tasks.md`
- `openspec/changes/add-saas-ops-toolkit/specs/saas-ops-toolkit/spec.md`

Toolkit (15 files):

- `toolkits/saas-ops-toolkit/package.json` (version 0.1.0)
- `toolkits/saas-ops-toolkit/.claude-plugin/plugin.json` (version 0.1.0)
- `toolkits/saas-ops-toolkit/README.md`
- Six shims under `toolkits/saas-ops-toolkit/skills/<name>/SKILL.md`.
- Six protocols under `toolkits/saas-ops-toolkit/references/<name>/protocol.md`.

The six skills are `clickup-manage-tasks`, `airtable-manage-bases`,
`calendly-schedule-meetings`, `typeform-build-forms`,
`activecampaign-manage-campaigns`, and `nocrm-manage-pipeline`.
The `package.json` catalog lists exactly these six names.

```text
toolkits/saas-ops-toolkit/
├── .claude-plugin/plugin.json
├── package.json
├── README.md
├── references/<six protocols>
└── skills/<six shims>
```

## Frontier statement

Strategy stays upstream in `revenue-growth-toolkit`. Tool operation
stays in this toolkit. The README holds the frontier table. Each
protocol repeats the frontier for its tool. Pipeline health analysis
stays in upstream `revenue-ops`. Campaign strategy, budget pacing,
and kill rules stay upstream. No upstream protocol was copied.

## Sources read

- The contract in `subordinate-saas-ops.md` (full text).
- `toolkits/logistics-toolkit/` (plugin, package, README, shim shape).
- `toolkits/revenue-growth-toolkit/skills/` (`revenue-ops`,
  `revenue-ops-triage`, `social-publishing`).
- `shared/skills/gwscli*` plus one recipe protocol (shim and
  protocol split, safety lines).
- `toolkits/pricing-strategies-toolkit/` layout (new toolkit peer).
- `openspec/changes/add-gwscli-shared-skills/` (change shape).

## Commands run and exact results

JSON parse:

```bash
python3 -m json.tool toolkits/saas-ops-toolkit/package.json
python3 -m json.tool toolkits/saas-ops-toolkit/.claude-plugin/plugin.json
```

Result: both commands exit 0.

Skill validators:

```bash
python3 .github/scripts/check-skills-catalog.py
python3 .github/scripts/check-sss-shims.py
python3 toolkits/make-no-mistakes-toolkit/scripts/validate-skills.py toolkits/saas-ops-toolkit/skills
```

Results: catalog exit 0 (`skills catalog OK (26 units)`). SSS exit
0 (568 skills, 0 new violations). Skill check exit 0
(`OK: 6 skills validated`).

OpenSpec check:

```bash
openspec validate add-saas-ops-toolkit --strict
```

Result: exit 0. Output: `Change 'add-saas-ops-toolkit' is valid`.

Prose gate (Markdown): each new Markdown file passed
`prose_gate.py markdown <file>` with exit 0. The first pass failed
on long sentences. It also failed on semicolons. It also failed on
rotated synonyms. The source text was fixed. No bypass marker was
used in any file.

Prose gate (commit messages): each message passed
`prose_gate.py commit-msg <file>` with exit 0 before its commit.

Pre-commit hooks: all hooks passed on each commit. The hooks include
the marketplace version check. They include the catalog check. They
include the SSS shim check. They include the STE prose check.

## Commits

1. `f54da0c5` — `docs(saas-ops): add openspec change for saas-ops-toolkit`
   (5 files).
2. `ad367bb6` — `feat(saas-ops): add saas-ops-toolkit with six tool skills`
   (15 files).
3. This evidence commit. Its hash is the branch HEAD after this
   commit. Run `git log --oneline -3` to read it.

Incident during commit 2: a generic temp file name held the commit
message. A parallel session used the same temp name. The first
commit attempt took the other session's message text. The fix was
an amend with a unique temp path. The final subject was checked
with `git log -1 --format=%s`. It reads correctly now.

## Open items

1. Macro-plan source missing. The contract names a macro-plan file
   (§5 Fase 5 and §4 [CRM]). No macro-plan file exists in this
   repository at the base commit. A full-text search found no
   match for the plan name or for the six tool names as a set.
   Scope followed the contract text instead. The controller should
   attach the macro-plan or accept the contract text as the source.
2. Marketplace registration pending. The contract excludes the root
   `marketplace.json` from this change. The controller adds the
   `saas-ops-toolkit` entry after review. Until then the toolkit
   installs through its own `package.json` catalog only.
3. Live proof pending for all six tools. No smoke test ran against
   a real vendor account. Each protocol states this fact. The
   first smoke step per tool is one read call with a user-owned
   token. Endpoint and field names must be checked against the
   vendor surface before that first call.
4. No web toolkit registry entry exists yet. The contract excludes
   registry edits. The controller owns that step with item 2.

## Safety record

- No token or secret appears in any created file.
- Each protocol names one environment variable per credential.
- Each protocol requires user approval before a write.
- Each protocol requires a read-back after a write.
- Delete steps require an exact ID from a fresh read.
- The ActiveCampaign send step requires explicit approval.
