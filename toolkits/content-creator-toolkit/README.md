# Content Creator Toolkit

Recorded/post content production for agents: ideate a concept,
render a vertical animation reel without footage, clip a long
recording into ranked Shorts/Reels/TikTok, edit video on a
timeline, and edit photos with layers. Each skill is an operator
protocol over an external tool; no upstream code, templates, or
assets are vendored in this repo.

Taxonomy: `[CON]` (macro-plan §2), Phase 3 first five skills.

## Boundary (read this first)

| Concern | Owner |
|---|---|
| Dev process and lifecycle discipline | `make-no-mistakes-toolkit` |
| Live production (avatar, OBS, streaming) | `streamer-vtuber-toolkit` (Wave 1-D, not in this change) |
| Recorded/post production (this toolkit) | `content-creator-toolkit` |

The live-to-clip handoff is one-way: live tooling produces a
recorded ISO file (plus transcript when available); this toolkit
clips and edits that recording. Nothing here transmits live.

Existing neighbors stay where they are and are only referenced:
the `hyperframes-*` and `media-use` skills (HTML-to-video)
cataloged in the environment, and publishing/attribution skills
in `revenue-growth-toolkit`. This toolkit does not duplicate them.

## Skills

| Skill | Tag | Upstream | License | Mode |
|---|---|---|---|---|
| `creative-direct-ideation` | [DIR] | smixs/creative-director-skill | CC-BY-4.0 | Adapted protocol, attribution in protocol |
| `animation-render-reels` | [ANI] | artemnovitckii/claude-animation-skills | MIT | Adapted style specs, render via HyperFrames |
| `clipmint-generate-shorts` | [CLP] | kleZ799/clipmint | MIT | Operate the ClipMint app |
| `filmcraft-edit-video` | [CRF·MOV] | storytold/filmcraft | MIT or Apache-2.0 | Operate via `filmcraft-cli`/MCP |
| `photocraft-edit-photo` | [CRF·IMG] | storytold/photocraft | MIT or Apache-2.0 | Operate via `photocraft-cli`/MCP |

Every skill follows SSS shape: a thin `skills/<slug>/SKILL.md`
shim plus the substantive protocol at
`references/<slug>/protocol.md` (when to use, inputs/commands,
steps, output verification, honest limits, license/attribution).

## Verification status (honest)

- Repo gates for this scaffold: skills catalog and SSS shim checks
  pass (see `openspec/changes/add-content-creator-toolkit/evidence/`).
- Binary smokes are **pending**, not claimed: in the scaffold
  environment `clipmint`, `filmcraft-cli`, `photocraft-cli`, and
  `hyperframes` are not on PATH. Each protocol carries its own
  create -> edit/export -> inspect-output smoke recipe; run it on
  the target host and record the evidence before describing a
  skill as covered. This follows macro-plan §12.5 (source review
  is not execution).

## Layout

- `.claude-plugin/plugin.json` — plugin identity and version
- `package.json` — `@chimeranext/content-creator-toolkit` catalog
  (`skills: [{source, skills}]`)
- `skills/<slug>/SKILL.md` — thin SSS shims (triggers + routing)
- `references/<slug>/protocol.md` — protocol SSOT per skill
