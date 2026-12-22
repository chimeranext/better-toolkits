# Design

## Context

- Macro-plan §2 defines `[CON] content-creator-toolkit` as "produce
  recorded/post content", with `hyperframes*` and `media-use` as
  existing neighbor skills. §5 Phase 3 lists the candidate skills;
  this change lands the first five named in the subordinate contract.
- Macro-plan §12.4 extracts, from upstream README headings:
  ClipMint features (ranked clips "and say why", captions/jump-cuts/
  punch-ins, Shorts/Reels/TikTok packaging, scheduling, analytics
  loop); the 16 animation styles of claude-animation-skills rendered
  locally via HyperFrames; and the creative-director method
  (SIT/TRIZ, 571-case Cannes library, patterns P01–P18).
- Macro-plan §12.5 extracts the Craft family pattern: Rust apps with
  an operable CLI plus MCP server, discoverable `commands`, undo,
  interchangeable artifacts. The extractable asset is an operator
  skill per app — **after** executing its smoke. Getty/skills
  `storytold-craft` is a 2026-10-12 source review: smoke recipes
  source-checked, not executed; 80 cases are test plans, not results.
- Upstream facts re-checked 2026-12-15 against the live READMEs:
  FilmCraft and PhotoCraft are dual-licensed MIT **or** Apache-2.0
  and expose `filmcraft-cli commands` / `photocraft-cli run|batch|mcp`;
  ClipMint ships desktop builds (Windows tested by upstream, macOS/
  Linux builds untested by upstream on a real desktop) and documents
  an app workflow, not a headless CLI. Protocols cite commands only
  where the upstream README documents them.
- Scaffold environment check (2026-12-15): `clipmint`,
  `filmcraft-cli`, `photocraft-cli`, and `hyperframes` are not on
  PATH; `ffmpeg` is. Therefore every binary smoke is pending and is
  declared as pending in each protocol and in the evidence file.

## Goals / Non-goals

**Goals:**

- A catalog-valid toolkit scaffold mirroring `logistics-toolkit`
  (plugin.json, package.json catalog, README, `skills/`,
  `references/`).
- Five SSS skills: minimal shim `SKILL.md`, substantive protocol at
  `references/<slug>/protocol.md` (the relocation target the SSS
  gate enforces).
- Honest verification status per skill: what the upstream README
  documents is cited; what was not executed is marked pending.

**Non-goals:**

- Vendoring upstream code, templates, fonts, or case libraries.
  MIT/Apache material is operated externally or adapted as original
  protocol text with its notice kept; the CC-BY-4.0 creative-direct
  material is adapted with attribution and no copied library.
- Installing binaries, running renders, or claiming smokes.
- Root `marketplace.json` registration (controller-owned).
- Any skill outside the five contracted slugs.

## Decisions

### D1: One new toolkit, five skills, SSS shape

Placement mirrors `toolkits/logistics-toolkit/`: identity in
`.claude-plugin/plugin.json`, agent-agnostic catalog in
`package.json` (`skills: [{source, skills}]`), human entry in
`README.md`. Each skill is a thin shim whose body is exactly a title
plus one pointer paragraph to `references/<slug>/protocol.md`
(protocol SSOT), which is the shape `.github/scripts/check-sss-shims.py`
enforces for non-baselined skills. Skill descriptions live in the
shim frontmatter (triggers), procedure lives only in the protocol.

### D2: Operate upstream tools; never vendor them

| Skill | Upstream | License | Mode |
|---|---|---|---|
| `clipmint-generate-shorts` | kleZ799/clipmint | MIT | Operate the desktop app; outputs are the ranked clip files + packaging text it writes |
| `animation-render-reels` | artemnovitckii/claude-animation-skills | MIT | Adapt the 16 style specs; render via HyperFrames (upstream `build.py` path or installed `hyperframes-*` skills), no upstream templates vendored |
| `creative-direct-ideation` | smixs/creative-director-skill | CC-BY-4.0 | Adapted original protocol; attribution line in the protocol; no 571-case library copied |
| `filmcraft-edit-video` | storytold/filmcraft | MIT or Apache-2.0 | Operate via `filmcraft-cli`/MCP; choose Apache-2.0, keep notice |
| `photocraft-edit-photo` | storytold/photocraft | MIT or Apache-2.0 | Operate via `photocraft-cli`/MCP; choose Apache-2.0, keep notice |

Root license stays BSL-1.1 for this repo's own text; upstream notices
stay attached to the upstream material they describe (macro-plan
§6.4 / §12 preamble).

### D3: Commands only where upstream documents them

- FilmCraft: `filmcraft-cli commands` (discoverable registry),
  `filmcraft-cli mcp --headless`, `filmcraft-cli mcp`. The protocol
  teaches discovery-first use; it does not hardcode engine command
  ids beyond the documented `engine.execute` envelope shape.
- PhotoCraft: `photocraft-cli run <doc> --cmd <id> --params <json>
  --out <file>`, `photocraft-cli batch --actions <json> --in <dir>
  --out <dir>`, `photocraft-cli mcp`, `--help` on every subcommand.
- ClipMint: no headless CLI is documented upstream, so the protocol
  operates the app (prompt box, render settings, clips folder) and
  verifies the files it produces. Inventing CLI flags is prohibited.
- Animation: upstream quick skills run
  `spec.json -> template.html -> HyperFrames -> mp4`
  (1080x1920, 30 fps) plus a contact sheet. The protocol routes to
  that documented path or to the installed `hyperframes-*` skills,
  and requires a frame/contact-sheet check before delivery.

### D4: Verification status is part of the protocol

Each protocol ends with an honest verification block: `Verified`
(write what was actually checked — here: upstream README/licence
facts and repo gates), `Pending` (the smoke recipe: install binary,
run the documented create -> edit -> export -> inspect-output cycle,
record results). A skill must not be described as covered or
smoke-tested until its pending recipe runs. This follows §12.5 and
the Getty/skills warning instead of repeating it.

### D5: Boundary declared in README

`README.md` states: process = `make-no-mistakes-toolkit` (disciplined
dev lifecycle), live = `streamer-vtuber-toolkit` (Wave 1-D, produces
live and hands recorded ISO + transcript to this toolkit's clipping),
recorded/post production = this toolkit. The live-to-clip handoff
contract (ISO recording + transcript in, captioned clips out) is
documented in the ClipMint protocol.

## Risks

- Upstream CLIs move fast (both Craft apps are alpha). Mitigation:
  protocols require running `commands`/`--help` discovery before any
  mutating step and pin nothing beyond documented envelopes.
- ClipMint on Linux is untested upstream. Mitigation: protocol marks
  Linux use as pending smoke and keeps Windows as the upstream-tested
  path; outputs are verified as files regardless of host.
- CC-BY-4.0 adaptation drift: the ideation protocol summarizes
  methods in original words with attribution; if upstream terms
  change, the protocol must be re-checked before reuse.
- Marketplace absence: until the controller registers the plugin,
  Claude Code marketplace installs do not list this toolkit. The
  `package.json` catalog still makes the skills installable via the
  skills catalog path, and repo gates already cover the toolkit.

## Multi-harness impact

- Claude Code: plugin identity via `.claude-plugin/plugin.json`
  (marketplace entry pending controller), skills discovered from
  `skills/<slug>/SKILL.md`.
- Cursor / OpenCode / generic agents: `package.json` `skills`
  catalog (`source: chimeranext/better-toolkits`) lists the five
  slugs; protocols are plain Markdown under `references/`.
- No hooks, commands, or shared files are touched.
