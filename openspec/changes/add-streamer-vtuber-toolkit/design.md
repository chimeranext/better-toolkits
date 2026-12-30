# Design

## Context

Macro-plan sources (read before this design):

- §2 `[VTU]` taxonomy: `live2d-rig-from-image` (ADAPT,
  shino369/live2d-from-image), `live2d-manage-models` (ADAPT, HKUDS
  cli-anything-live2d, 42 commands), `obs-design-scenes` (ADAPT,
  ironystock/agentic-obs scene-designer), `livestream-plan-stage`
  (ADAPT, social-media-skills, STAGE frame, human-native broadcast),
  `vtuber-produce-shows` (own frame from Alive 9151).
- §5 Fase 4 assigns the scaffold change plus later changes
  (`live2d-avatar-pipeline`, `obs-streaming-ops`,
  `livestream-production`) and states the phase verification: a
  Live2D pipeline that produces a loadable `.moc3`, OBS control over
  a real instance via MCP, and a local test-recording smoke before
  anything is declared covered.
- §12.4 records the extraction evidence per upstream: licenses
  (MIT for shino369/live2d-from-image, ironystock/agentic-obs, and
  social-media-skills; Apache-2.0 for HKUDS CLI-Anything), the
  agentic-obs MCP tool families (Scene, Recording, Streaming,
  Sources, Audio, Presets, Screenshot), and the 42-command
  cli-anything-live2d surface (inspect/validate/motions/textures/
  physics/params).

Repo precedent (read before this design):

- `toolkits/logistics-toolkit/`: `plugin.json` identity,
  `package.json` skills catalog with `{source, skills}`, README,
  flat skills, and `references/<name>/protocol.md` protocols.
- `shared/skills/gwscli/SKILL.md`: the minimal valid SSS shim —
  frontmatter plus one pointer to the protocol SSOT.
- `.github/scripts/check-sss-shims.py`: for toolkits, the shim body
  is exactly a `#` title plus one pointer paragraph containing the
  protocol link and the words `(protocol SSOT)`.
- `.github/scripts/check-skills-catalog.py` and
  `toolkits/make-no-mistakes-toolkit/scripts/validate-skills.py`
  are the catalog and frontmatter gates used by other toolkits.

## Goals / Non-Goals

**Goals:**

- A constructible, catalog-validatable new toolkit with its first
  five skills, created in the order: proposal/design/tasks/specs,
  then toolkit files, then evidence.
- SSS shape: thin shims, substantive original protocol text.
- Honest limits: external tools are operated, not vendored; no
  unexecuted smoke is reported as executed; unverified upstream
  details stay marked as unverified in the protocols.

**Non-Goals:**

- Executing the Live2D pipeline, the CLI harness, or an OBS MCP
  session in this scaffold change. Those smokes belong to the
  Fase 4 follow-up changes and must run against the real tools
  before any skill is declared covered.
- Adopting AGPL code from `langcore-live2d-studio` (no
  `live2d-track-face` skill in this change).
- Vendoring SMIX, or claiming HarDEA/SMIX capabilities that the
  macro-plan did not verify (§12.4: HarDEA is a JS shell only;
  VTuber Studio integration is blocked pending real guide text).
- Registering the toolkit in the root `marketplace.json`; the
  controller owns that integration.
- Skills beyond the five listed (OBS audio/presets/studio-mode,
  `vtuber-operate-avatar`, SMIX switcher) — they remain planned
  taxonomy entries, not files in this change.

## Decisions

### D1: One toolkit, five flat skills, SSS shape

Skills are flat folders under `toolkits/streamer-vtuber-toolkit/skills/`,
each a thin shim, with the protocol at
`toolkits/streamer-vtuber-toolkit/references/<slug>/protocol.md`.
Flat names follow the macro-plan taxonomy prefixes (`live2d-*`,
`obs-*`, `livestream-*`, `vtuber-*`) and read as
`<tool>-<verb>-<object>`.

### D2: Adapt in original text, attribute per-file

MIT/Apache upstreams are adapted (summarized workflows, original
wording), never copied in bulk. Each protocol carries a
license/attribution section naming the upstream repo, its license
as recorded in §12.4, and the instruction to keep the upstream
notice when redistributing adapted material. AGPL material is
excluded wholesale per §6.4 of the macro-plan.

### D3: Operate external tools; invent no command surface

Protocols name command groups and tool families that §12.4
verified (for example the 42-command Live2D harness groups and
the agentic-obs MCP families) and require the operator to confirm
exact flags from the installed tool's own `--help` or MCP tool
list before running anything. Where this scaffold did not verify
an exact invocation, the protocol says so plainly instead of
presenting a guessed command as fact.

### D4: Boundary with `[CON]` is a handoff contract, not overlap

This toolkit produces live output. Recorded-video editing and
clipping live in the planned `content-creator-toolkit` `[CON]`.
The handoff is one-way and explicit: `[VTU]` emits an ISO
recording plus a transcript; `[CON·CLP]` consumes them. The
README and the producing protocols state this boundary.

### D5: Toolkit identity files mirror logistics, scoped npm name

`plugin.json` mirrors the logistics-toolkit fields (name,
version 0.1.0, author, homepage, repository, license BSL-1.1,
keywords). `package.json` uses the scoped name
`@chimeranext/streamer-vtuber-toolkit` required by the contract,
with a `skills` catalog of `{source: chimeranext/better-toolkits,
skills: [...the five names...]}` so the catalog gate passes.

## Risks

- Upstream command surfaces drift (CLI harnesses, MCP tool names).
  Mitigation is written into every protocol: confirm against the
  installed tool before use; treat §12.4 group names as orientation,
  not as verified flags.
- Cubism Editor and VTube Studio are proprietary downstream tools
  in the Live2D path. The protocols name them as operator-side
  requirements, never as vendored dependencies.
- SMIX appears only as a commercial reference for switcher
  patterns in the README boundary note. No capability is claimed
  beyond what §12.4 recorded from its public feature list, and no
  skill operates it in this change.
