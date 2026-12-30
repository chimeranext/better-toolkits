# Proposal

## Why

ChimeraNext needs recorded/post content production as a reusable agent
capability: ideate a concept, generate vertical animation without
footage, clip a long recording into Shorts/Reels/TikTok, edit video,
and edit photos. The macro-plan taxonomizes this domain as
`[CON] content-creator-toolkit` (produce recorded/post content) and
places it in Phase 3. The boundary is explicit: process belongs to
`make-no-mistakes-toolkit`, live production belongs to the future
`streamer-vtuber-toolkit` (Wave 1-D). This change scaffolds the new
toolkit with its first five skills only.

## What Changes

- Create `toolkits/content-creator-toolkit/` with
  `.claude-plugin/plugin.json`, `package.json` (name
  `@chimeranext/content-creator-toolkit`, `skills` catalog with
  `{source, skills}`), and `README.md`.
- Add five skills in SSS shape (thin `SKILL.md` shim plus substantive
  `references/<slug>/protocol.md`):
  - `clipmint-generate-shorts` [CLP] — operate ClipMint
    (kleZ799/clipmint, MIT) to turn a long recording into ranked,
    captioned vertical clips.
  - `animation-render-reels` [ANI] — render vertical animation reels
    in upstream styles (artemnovitckii/claude-animation-skills, MIT)
    via HyperFrames.
  - `creative-direct-ideation` [DIR] — adapted creative-direction
    ideation (smixs/creative-director-skill, CC-BY-4.0, attribution in
    the protocol).
  - `filmcraft-edit-video` [CRF·MOV] — operate FilmCraft
    (storytold/filmcraft, Apache-2.0) via its CLI/MCP.
  - `photocraft-edit-photo` [CRF·IMG] — operate PhotoCraft
    (storytold/photocraft, Apache-2.0) via its CLI/MCP.
- Each protocol states when to use the skill, inputs, steps,
  output verification, honest limits, and the upstream
  license/attribution note. No upstream code is vendored.
- Operator smokes against the real binaries are **pending** (no
  ClipMint, `filmcraft-cli`, `photocraft-cli`, or `hyperframes`
  binary on PATH in the scaffold environment). Protocols declare
  this instead of claiming execution, per macro-plan §12.5.

## Capabilities

### New Capabilities

- `content-creator-toolkit`: recorded/post content production —
  ideation, animation reels, clipping to verticals, video editing,
  and photo editing as operator/protocol skills.

### Modified Capabilities

- None. The root `.claude-plugin/marketplace.json` entry is added by
  the controller, not by this change.

## Impact

- Code: new files only under `toolkits/content-creator-toolkit/` and
  `openspec/changes/add-content-creator-toolkit/`.
- Runtime: skills require the external tools named in each protocol
  (ClipMint app, HyperFrames, `filmcraft-cli`, `photocraft-cli`).
  Nothing is installed or vendored by this change.
- Governance: catalog gate (`check-skills-catalog.py`) and SSS gate
  (`check-sss-shims.py`) cover the new toolkit automatically.

## Non-goals

- No vendoring of upstream code, templates, case libraries, or assets.
- No claim of executed smoke tests. Per-binary smoke stays pending
  until the binary runs on the target machine.
- No root `marketplace.json` edit (controller owns it).
- No other `[CON]` skills (`visualstory-animate-film`,
  `effectcraft-animate-graphics`, `vectorcraft-draw-vector`,
  `figcraft-design-interface`, `soundcraft-mix-audio`, and the rest
  of the Craft family) and no `streamer-vtuber-toolkit` files.
- No publishing automation: protocols stop at verified local output;
  upload/scheduling stays a human-confirmed step in the tool itself.

## Success criteria

- `python3 .github/scripts/check-skills-catalog.py` passes with the
  new toolkit in the catalog.
- `python3 .github/scripts/check-sss-shims.py` passes with no new
  violation for the five skills.
- `openspec validate add-content-creator-toolkit` passes.
- Each of the five protocols contains: when-to-use, inputs/commands,
  steps, output verification, honest limits, license/attribution.
- README declares the boundary: process = make-no-mistakes,
  live = streamer-vtuber-toolkit.
