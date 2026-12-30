# Evidence — streamer-vtuber-toolkit scaffold (Wave 1-D)

Worker: sole implementer of `subordinate-streamer-vtuber.md`. No
subagents dispatched. No push, no PR. Work only in this worktree
(`.agents/worktrees/streamer-vtuber`, branch
`feat/streamer-vtuber-toolkit`, base `origin/dev` @39e7cbc8).

## Files changed (all new, claimed paths only)

OpenSpec change first (contract order), then the toolkit:

- `openspec/changes/add-streamer-vtuber-toolkit/proposal.md`
- `openspec/changes/add-streamer-vtuber-toolkit/design.md`
- `openspec/changes/add-streamer-vtuber-toolkit/tasks.md`
- `openspec/changes/add-streamer-vtuber-toolkit/specs/streamer-vtuber-toolkit/spec.md`
- `toolkits/streamer-vtuber-toolkit/.claude-plugin/plugin.json` (0.1.0)
- `toolkits/streamer-vtuber-toolkit/package.json`
  (name `@chimeranext/streamer-vtuber-toolkit`, 0.1.0, `skills`
  catalog `{source, skills}` with the five names)
- `toolkits/streamer-vtuber-toolkit/README.md` (scope; `[CON]`
  boundary — post/clipping belongs to content-creator-toolkit;
  SMIX commercial-reference only, nothing vendored)
- `toolkits/streamer-vtuber-toolkit/skills/<slug>/SKILL.md` ×5 —
  thin SSS shims (title + one protocol pointer paragraph)
- `toolkits/streamer-vtuber-toolkit/references/<slug>/protocol.md` ×5 —
  substantive original protocols, each with when/when-not, inputs
  and commands, steps, verification, honest limits, and a
  license/attribution section:
  - `live2d-rig-from-image` [L2D·IMG] — shino369/live2d-from-image, MIT attribution
  - `live2d-manage-models` [L2D·OPS] — HKUDS cli-anything-live2d, 42 commands, Apache-2.0
  - `obs-design-scenes` [OBS] — ironystock/agentic-obs via MCP, MIT; server not vendored/reimplemented
  - `livestream-plan-stage` [LIVE] — social-media-skills STAGE frame, MIT; human-native broadcast declared
  - `vtuber-produce-shows` [VTB·SKL] — own frame from Alive 9151 five areas; article not copied
- This evidence file.

Total: 18 files (17 scaffold + this evidence). No other path was
modified. Root `marketplace.json` untouched (controller-owned).
`subordinate-streamer-vtuber.md` is deleted before the last commit
and is gitignored in any case.

## Commands run, with exit / result

All run from the worktree root. Stderr was never discarded.

1. `python3 toolkits/make-no-mistakes-toolkit/scripts/validate-skills.py toolkits/streamer-vtuber-toolkit/skills`
   → `OK: 5 skills validated`, exit 0.
2. `python3 .github/scripts/check-skills-catalog.py`
   → `skills catalog OK (26 units)`, exit 0. (Was 25 units before
   this toolkit; the new unit joined the catalog cleanly.)
3. `python3 .github/scripts/check-sss-shims.py`
   → `sss-shims: 567 skills, 0 new violation(s), 0 baselined, 0 stale baseline entr(ies) fixable` + `OK (shrink-only baseline holds)`, exit 0.
4. `openspec validate add-streamer-vtuber-toolkit`
   → `Change 'add-streamer-vtuber-toolkit' is valid`, exit 0.
   The run also printed two pre-existing repo-level warnings about
   `rules.specs` in the OpenSpec config ("ignoring this artifact's
   rules"); they are not caused by this change and did not fail
   validation.
5. `python3 -m json.tool` on `package.json` and `plugin.json`
   → valid JSON, exit 0 (`JSON-OK`).
6. `grep -rn "dev/null"` over both claimed trees → no matches
   (stderr-redirect lint avoidance; protocols use `> out.log 2>&1`).
7. Exclusion greps: `langcore` appears only in exclusion sentences
   (README, proposal, design, spec) — no AGPL material vendored.
   `smix` appears only in the README commercial-reference note and
   one "not claimed as such" limit in `obs-design-scenes` — no
   vendored SMIX material, no HarDEA capability claim.
8. Commit-message gate, per message file in `/tmp/opencode/streamer-vtuber/`:
   `python3 shared/references/asd-ste100/scripts/prose_gate.py commit-msg <msgfile>`
   → exit 0 for all three messages (openspec docs, toolkit feat,
   evidence docs). Real commits re-run the same gate via the
   `commit-msg` pre-commit hook.
9. Hook pre-checks (the same tools the commit hooks invoke):
   - `python3 .github/scripts/marketplace_versioning.py sync` → exit 0, no output.
   - `bash shared/scripts/check-mcp-status.sh` → exit 0 (`OK (spawn probes pass, no servers in Error)`; one `opencode_console` needs-auth warning, explicitly not a failure).
   - `bash shared/bootstrap/scripts/sync-better-profile.sh --check --quiet` → exit 0.
   - `python3 .github/scripts/check-prose-standards.py` → exit 0 (shrink-only baseline holds).
10. `python3 shared/references/asd-ste100/scripts/prose_gate.py markdown <file>`
    over the five protocols, README, proposal, and design
    → exit 2 with hard findings (semicolons, >25-word sentences,
    synonym rotation) on every file. Declared, not hidden: this
    markdown gate is **not** a commit hook for these paths (the
    pre-commit config wires STE prose to `commit-msg` and to
    engineering-standards files only), and existing protocols fail
    it the same way (checked: logistics-supply-chain protocol
    exit 2 with 2 findings; hide-and-seek protect protocol exit 2
    with 49 findings). No bypass marker was added to fake a pass.

## Verification executed vs pending

Executed: catalog consistency (check 2), SSS shim shape (check 3),
skill frontmatter/structure (check 1), OpenSpec validity (check 4),
JSON validity (check 5), exclusion greps (checks 6–7), commit-msg
STE gate (check 8), and the commit-hook toolset (check 9). The
acceptance criterion "constructible/validatable by catalog, same
check as other toolkits" is met by checks 1–4.

Pending (declared, not executed, not claimed):

- Live2D smoke: rig a model and load the exported `.moc3` in a
  real runtime (VTube Studio/WebGL). No upstream pipeline binary
  was run in this scaffold.
- HKUDS harness smoke: no model folder was inspected/validated
  with the real 42-command harness; exact subcommand flags are
  deliberately not asserted in the protocol.
- OBS smoke: no OBS instance was controlled via the agentic-obs
  MCP server; no test recording was made.
- These belong to the Fase 4 follow-up changes
  (`live2d-avatar-pipeline`, `obs-streaming-ops`,
  `livestream-production`) per macro-plan §5. Tasks 4.4/4.5 in
  `tasks.md` stay unchecked.
- Controller integration: root `marketplace.json` entry, push,
  PR, dogfood, HITL merge. Not done by this worker (contract:
  no push).

## Uncertainties

- Upstream command surfaces (cli-anything-live2d subcommands,
  agentic-obs MCP tool names, live2d-from-image flags/layer rules)
  are recorded at group/family level from macro-plan §12.4 only.
  Each protocol instructs the operator to confirm exact
  invocations from the installed tool's own help/tool list and
  marks unverified detail as unverified instead of guessing.
- The STAGE acronym expansion was not verified against the
  upstream skill file in this scaffold; the protocol works with
  the five planning moves §12.4 verified (schedule, theme/
  run-through, assets/promotion, go-live, extend/repurpose) and
  flags quote-verification rather than inventing letters.
- Cubism/VTube downstream licensing for commercial export is
  operator-side and is not settled by any protocol here.
- The `openspec validate` config warnings (item 4 above) are
  pre-existing repo configuration noise, exit unaffected.

## Commits (logical groups, CvC)

Three commits, staged only by claimed paths (never `git add -A`):

1. `docs(streamer-vtuber): add openspec change for toolkit scaffold`
2. `feat(streamer-vtuber): add toolkit scaffold with five skills`
3. `docs(streamer-vtuber): record scaffold validation evidence`

Each message file passed
`python3 shared/references/asd-ste100/scripts/prose_gate.py commit-msg <msgfile>`
(exit 0) before committing. `subordinate-streamer-vtuber.md`
deleted before the final commit, per contract.
