# Evidence — notion naming cleanup

Worktree: `.agents/worktrees/naming-cleanup` · Branch:
`feat/notion-batch-naming-cleanup` · Base: `origin/dev` @ `39e7cbc8`.
Mode: single implementer, no subagents, no push. Contract:
`subordinate-naming-cleanup.md` (Wave 4-Q, Fase 10 [NAMING]).

## Objective and scope applied

Clean-cut prose rename of the legacy MCP denomination `notion-batch`
to the current MCP registration name `notion-multi-workspace`, in the
six claimed source files only. No content rewrite beyond the MCP
denomination. The macro-plan file was not present in this worktree.
A search for `Fase 10`, `NAMING`, and `notion-naming-cleanup` found
only unrelated execution-plan hits. Execution therefore followed the
self-contained subordinate contract. The contract defines the claimed
scope, the out-of-scope list, the evidence path, and the zero-hit
verification rule.

Claimed source files:

- `toolkits/logistics-toolkit/references/deep-research/protocol.md`
- `toolkits/logistics-toolkit/references/logistics-import/protocol.md`
- `toolkits/logistics-toolkit/references/notion-content-ingestion/protocol.md`
- `toolkits/logistics-toolkit/commands/logistics-import.md`
- `toolkits/schematics-pcb-design-toolkit/references/deep-research/protocol.md`
- `toolkits/schematics-pcb-design-toolkit/references/schematics-import/protocol.md`
- `openspec/changes/notion-naming-cleanup/**` (this evidence file)

## Before inventory (contract grep)

Command run before any edit:

```bash
grep -rn "notion-batch" toolkits/logistics-toolkit toolkits/schematics-pcb-design-toolkit --include="*.md" | grep -v node_modules
```

Result: **10 hits in 6 files**, 1 hit per line.

| File | Hits before | Lines |
|---|---:|---|
| `toolkits/logistics-toolkit/commands/logistics-import.md` | 1 | 10 |
| `toolkits/logistics-toolkit/references/deep-research/protocol.md` | 3 | 6, 112, 122 |
| `toolkits/logistics-toolkit/references/logistics-import/protocol.md` | 1 | 7 |
| `toolkits/logistics-toolkit/references/notion-content-ingestion/protocol.md` | 1 | 17 |
| `toolkits/schematics-pcb-design-toolkit/references/deep-research/protocol.md` | 3 | 6, 112, 122 |
| `toolkits/schematics-pcb-design-toolkit/references/schematics-import/protocol.md` | 1 | 6 |
| **Total claimed sources** | **10** | |

Full-worktree count before edits (excluding `.git` and `node_modules`):
23 hits = 10 claimed sources + 7 in `apps/web/public/**` + 1 in a
historical changelog + 5 in the subordinate contract file itself.

## Files touched

Same six claimed source files, mechanical denomination replacement
only (`git diff`: 6 files, 10 insertions, 10 deletions):

| File | Replacements |
|---|---:|
| `toolkits/logistics-toolkit/commands/logistics-import.md` | 1 |
| `toolkits/logistics-toolkit/references/deep-research/protocol.md` | 3 |
| `toolkits/logistics-toolkit/references/logistics-import/protocol.md` | 1 |
| `toolkits/logistics-toolkit/references/notion-content-ingestion/protocol.md` | 1 |
| `toolkits/schematics-pcb-design-toolkit/references/deep-research/protocol.md` | 3 |
| `toolkits/schematics-pcb-design-toolkit/references/schematics-import/protocol.md` | 1 |
| **Total** | **10** |

Note on line 122 of both `deep-research/protocol.md` copies. The
replacement also covers the `mcp/<legacy-name>/` path component. The
contract requires zero hits in the final grep on claimed files. The
contract also forbids content rewrites beyond the MCP denomination.
Integrator observation: the actual server package lives at
`shared/mcp/notion-multi-workspace/`. Its `package.json` name is
`@chimeranext/notion-multi-workspace`. A path correction would exceed
this contract. This change does not correct that path.

## After inventory (verification)

Contract grep after edits, same command as above: **0 hits** in
`toolkits/logistics-toolkit` and
`toolkits/schematics-pcb-design-toolkit` (grep exit 1, no lines).

Explicit grep on the six claimed source files: **0 hits** of the
legacy term in every file.

New-name occurrences in claimed sources after edits:

| File | Legacy hits after | `notion-multi-workspace` occurrences after |
|---|---:|---:|
| `toolkits/logistics-toolkit/commands/logistics-import.md` | 0 | 1 |
| `toolkits/logistics-toolkit/references/deep-research/protocol.md` | 0 | 3 |
| `toolkits/logistics-toolkit/references/logistics-import/protocol.md` | 0 | 1 |
| `toolkits/logistics-toolkit/references/notion-content-ingestion/protocol.md` | 0 | 2 |
| `toolkits/schematics-pcb-design-toolkit/references/deep-research/protocol.md` | 0 | 3 |
| `toolkits/schematics-pcb-design-toolkit/references/schematics-import/protocol.md` | 0 | 1 |

`notion-content-ingestion/protocol.md` shows 2 new-name occurrences
after the change. Line 17 is the replaced occurrence. Line 21
already used the current registration name before this change. Total
new-name occurrences after: 11. The total is 10 replacements plus
1 pre-existing occurrence.

Historical citations: the legacy term remains only in this evidence
file. The remaining strings are the objective line, the grep
commands, and the branch name. The six claimed source files verify
at zero hits. The contract allows explicit historical citations.

## Remainder outside scope (detected, not touched)

1. Generated web mirror — `apps/web/public/**`: 7 hits in 3 files,
   untouched per contract (regenerated at integration):
   - `apps/web/public/opencode/skills/schematics-pcb-design-deep-research/SKILL.md` — 3 hits (lines 11, 117, 127)
   - `apps/web/public/opencode/skills/logistics-deep-research/SKILL.md` — 3 hits (lines 11, 117, 127)
   - `apps/web/public/opencode/skills/notion-content-ingestion/SKILL.md` — 1 hit (line 26)
2. Historical changelog — `toolkits/instructional-design-toolkit/CHANGELOG.md`
   line 20: 1 hit, untouched per contract (historical entry for the
   former local MCP server package).
3. `subordinate-naming-cleanup.md`: 5 hits in the contract file
   itself. Gitignored, not committed, and deleted before the last
   commit per contract.
4. Branch name `feat/notion-batch-naming-cleanup` still contains the
   legacy term. Branch renaming is outside the claimed file scope.
5. Root marketplace manifest: explicitly out of scope per contract,
   not touched. If the integration gate requires a version bump for
   `references/`/`commands/` changes, that bump belongs to the
   integrator step, not to this subordinate.

Full-worktree legacy hits after source edits and before this
evidence file existed: 13 = 5 subordinate contract + 7 web mirror
+ 1 historical changelog. Claimed sources: 0.

## Commands run

```bash
git status --porcelain; git branch --show-current; git log --oneline -5
grep -rn "notion-batch" toolkits/logistics-toolkit toolkits/schematics-pcb-design-toolkit --include="*.md" | grep -v node_modules
grep -rn "notion-batch" . --exclude-dir=node_modules --exclude-dir=.git
grep -rn "notion-multi-workspace" toolkits/logistics-toolkit toolkits/schematics-pcb-design-toolkit shared
# edits: replaceAll legacy -> notion-multi-workspace in the 6 claimed files
grep -rn "notion-batch" toolkits/logistics-toolkit toolkits/schematics-pcb-design-toolkit --include="*.md" | grep -v node_modules   # after: 0 hits
grep -c "notion-batch" / "notion-multi-workspace" per claimed file        # after: 0 / 1,3,1,2,3,1
python3 shared/references/asd-ste100/scripts/prose_gate.py markdown openspec/changes/notion-naming-cleanup/evidence/evidence-naming-cleanup.md
git diff --stat; git diff
```

Commit messages verified with
`python3 shared/references/asd-ste100/scripts/prose_gate.py commit-msg <msgfile>`
before committing. Staging limited to the claimed paths. No push.
