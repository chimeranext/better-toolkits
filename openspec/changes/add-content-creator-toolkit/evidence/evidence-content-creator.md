# Evidence — add-content-creator-toolkit (Wave 1-C)

- Worktree: `.agents/worktrees/content-creator`
- Branch: `feat/content-creator-toolkit` (base `origin/dev` @39e7cbc8)
- Push: **none** (per contract; controller owns push, PR, and the
  root `marketplace.json` entry)
- Contract file: `subordinate-content-creator.md` (gitignored, not
  committed; deleted before the last commit per contract)

## Files changed (18 + this evidence file)

OpenSpec change `openspec/changes/add-content-creator-toolkit/`:

- `.openspec.yaml`
- `proposal.md`
- `design.md`
- `tasks.md` (4.3 checked in the evidence commit)
- `specs/content-creator-toolkit/spec.md`
- `evidence/evidence-content-creator.md` (this file)

Toolkit `toolkits/content-creator-toolkit/`:

- `.claude-plugin/plugin.json` (name `content-creator-toolkit`, 0.1.0)
- `package.json` (name `@chimeranext/content-creator-toolkit`,
  0.1.0, `skills` catalog with the five slugs)
- `README.md` (boundary: process = make-no-mistakes, live =
  streamer-vtuber-toolkit Wave 1-D, recorded/post = this toolkit)
- `skills/clipmint-generate-shorts/SKILL.md` +
  `references/clipmint-generate-shorts/protocol.md` [CLP]
- `skills/animation-render-reels/SKILL.md` +
  `references/animation-render-reels/protocol.md` [ANI]
- `skills/creative-direct-ideation/SKILL.md` +
  `references/creative-direct-ideation/protocol.md` [DIR]
- `skills/filmcraft-edit-video/SKILL.md` +
  `references/filmcraft-edit-video/protocol.md` [CRF·MOV]
- `skills/photocraft-edit-photo/SKILL.md` +
  `references/photocraft-edit-photo/protocol.md` [CRF·IMG]

No other paths touched. No upstream code, templates, fonts, or
case libraries vendored.

## Commits (logical groups)

1. `bea20ee6` — `docs(content-creator): add toolkit openspec change`
   (5 OpenSpec files; validated, then tasks 2-4.1 updated in group 2)
2. `5049db79` — `feat(content-creator): add toolkit scaffold and five skills`
   (13 toolkit files + `tasks.md` sync)
3. This evidence commit — `docs(content-creator): add scaffold evidence`
   (this file + final `tasks.md` 4.3 check)

Both commit messages were validated before committing:

- `python3 shared/references/asd-ste100/scripts/prose_gate.py commit-msg /tmp/opencode/msg1.txt` → exit 0
- `python3 shared/references/asd-ste100/scripts/prose_gate.py commit-msg /tmp/opencode/msg2.txt` → exit 0

Pre-commit hooks passed on both commits (marketplace sync, MCP
status, better-profile sync, catalog, SSS, prose-baseline,
skillspector advisory post-commit). Staging used explicit claimed
paths only (never `git add -A`).

## Commands run and results

| Command | Exit | Result |
|---|---|---|
| `openspec validate add-content-creator-toolkit` | 0 | `Change 'add-content-creator-toolkit' is valid` (`openspec` 1.14.0) |
| `python3 .github/scripts/check-skills-catalog.py` | 0 | `skills catalog OK (26 units)` — was 25 units before the scaffold |
| `python3 .github/scripts/check-sss-shims.py` | 0 | `567 skills, 0 new violation(s)` — five new shims pass SSS shape |
| `python3 -m json.tool toolkits/content-creator-toolkit/package.json` | 0 | valid JSON |
| `python3 -m json.tool toolkits/content-creator-toolkit/.claude-plugin/plugin.json` | 0 | valid JSON |
| `python3 shared/references/asd-ste100/scripts/prose_gate.py commit-msg <msgfile>` (both messages) | 0 | allow |
| `command -v clipmint filmcraft-cli photocraft-cli hyperframes ffmpeg` | — | first four `MISSING`; `ffmpeg` at `/usr/bin/ffmpeg` |
| `git diff --stat origin/dev..HEAD` | 0 | 18 files, 1105 insertions before this evidence file |

Upstream facts re-checked 2026-12-15 by fetching the live READMEs
(no text vendored; facts only):
`kleZ799/clipmint`, `artemnovitckii/claude-animation-skills`,
`smixs/creative-director-skill`, `storytold/filmcraft`,
`storytold/photocraft` (all `raw.githubusercontent.com/.../main/README.md`).

Also run for information only (not a CI gate for these paths):
`prose_gate.py markdown <file>` on the new Markdown files exits 2
(long-sentence/semicolon/synonym findings). The pre-existing
`toolkits/logistics-toolkit/references/logistics-supply-chain/protocol.md`
also exits 2, and CI applies the Markdown prose gate only to the
baselined engineering-standards scope. Recorded here as a checked,
non-blocking, pre-existing-pattern result; commit messages (the
contracted CvC gate) pass at exit 0.

## Verification executed vs pending

Executed:

- OpenSpec validation (exit 0), skills-catalog gate (exit 0,
  26 units), SSS shim gate (exit 0, 0 new violations), JSON
  validity of both manifests, CvC commit-message gate (exit 0),
  pre-commit hooks on both commits.
- Upstream README/licence fact check for all five upstreams
  (2026-12-15), including corrections noted under Uncertainties.

Pending (declared in each protocol; **no smoke claimed**):

| Skill | Missing binary | Pending smoke recipe (in protocol) |
|---|---|---|
| `clipmint-generate-shorts` | `clipmint` app not installed | Install app, clip a short known recording (exact-span, then prompt mode), verify 9:16 files with `ffprobe` |
| `animation-render-reels` | `hyperframes` not on PATH | Install one documented route, render smallest 2D style, verify mp4 (1080x1920/30fps) + contact sheet |
| `creative-direct-ideation` | n/a (text protocol) | Run one full cycle on a small known brief; check output against the protocol verification list |
| `filmcraft-edit-video` | `filmcraft-cli` missing | `filmcraft-cli commands`, minimal project create -> place -> export H.264 MP4, verify with `ffprobe` + extracted frames |
| `photocraft-edit-photo` | `photocraft-cli` missing | One documented `run` edit on a copy, export PNG, inspect exported pixels |

Per macro-plan §12.5, the Getty/skills Craft review was source
review only; these protocols do not upgrade it to execution.

## Uncertainties and corrections vs contract text

1. **FilmCraft/PhotoCraft licence**: contract says Apache-2.0;
   upstream README states dual MIT **or** Apache-2.0. Protocols
   record the dual licence and choose Apache-2.0, keeping the
   upstream notice. No code is vendored either way.
2. **ClipMint has no documented headless CLI**: it ships desktop
   builds (Windows = upstream-tested; macOS beta; Linux untested
   on a real desktop). The protocol operates the app workflow and
   verifies output files; no CLI flags were invented.
3. **Animation style count**: macro-plan says 16 styles; the
   current upstream README table lists 15 style names plus the
   `zach-d-films` alias. The protocol lists exactly those names
   and notes the discrepancy instead of padding the count.
4. **HyperFrames neighbors**: `hyperframes-*` skills are installed
   in this environment (`~/.agents/skills`) and referenced by the
   macro-plan as existing catalog; they are not files in this
   repo. Route B in the animation protocol therefore depends on
   that external install being present on the target machine.
5. **Ideation originality**: upstream states its 571 source URLs
   are unverified (12 low-confidence cards). This adaptation
   vendors no case library, so the saturation cap is a caution
   flag, not an empirical measurement. Attribution required by
   CC-BY-4.0 is at the top of the protocol.
6. **Marketplace registration pending**: root
   `.claude-plugin/marketplace.json` intentionally untouched
   (controller-owned). Until registered, the plugin is not listed
   for marketplace installs; the `package.json` catalog gate
   already covers the toolkit. `marketplace_versioning.py sync`
   passes because it only checks registered plugins.
7. **Craft alpha status**: both Craft apps self-describe as
   alpha/early with named gaps (no `.prproj` import or plugins
   for FilmCraft; not a Photoshop replacement for PhotoCraft).
   Protocols require discovery (`commands`/`--help`) before any
   mutating step and treat upstream capability numbers as
   upstream claims, not repo measurements.
