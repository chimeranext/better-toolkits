# Proposal

## Why

No toolkit in this monorepo covers live VTuber production: turning a
character illustration into a rigged Live2D model, managing that model,
designing OBS scenes, planning a livestream, and producing a show
end to end. The macro-plan taxonomizes this domain as `[VTU]`
(MACRO-PLAN §2, §5 Fase 4, §12.4) and assigns it a new toolkit,
`streamer-vtuber-toolkit`, that "produce en vivo" — as opposed to the
planned `content-creator-toolkit` `[CON]`, which produces recorded and
posted content.

## What Changes

- New toolkit `toolkits/streamer-vtuber-toolkit/` with marketplace
  identity files (`plugin.json`), an npm catalog (`package.json`,
  name `@chimeranext/streamer-vtuber-toolkit`), and a README that
  states the boundary with `[CON]` and the commercial-only reference
  role of SMIX.
- Five skills in SSS shape (thin `SKILL.md` shim plus a substantive
  `references/<slug>/protocol.md`):
  - `live2d-rig-from-image` `[L2D·IMG]` — adapt the
    `shino369/live2d-from-image` pipeline (MIT) in original text.
  - `live2d-manage-models` `[L2D·OPS]` — operate the HKUDS
    cli-anything-live2d harness (42 commands) as an external tool.
  - `obs-design-scenes` `[OBS]` — adopt the `ironystock/agentic-obs`
    scene-designer surface via its MCP server; no server vendored.
  - `livestream-plan-stage` `[LIVE]` — adapt the STAGE planning
    frame from `social-media-skills` (MIT); the broadcast itself is
    human-native and is declared as such.
  - `vtuber-produce-shows` `[VTB·SKL]` — original frame built from
    the five areas named by Alive article 9151 (speaking, streaming,
    editing, planning, copyright); the article text is not copied.
- Root `marketplace.json` registration is out of scope for this
  change; the controller integrates it.

## Capabilities

### New Capabilities
- `streamer-vtuber-toolkit`: the five skills above, each with
  when-to-use guidance, inputs and commands, steps, verification,
  honest limits, and an upstream license/attribution note where one
  applies.

### Modified Capabilities
- None.

## Impact

- Code: new files only under `toolkits/streamer-vtuber-toolkit/` and
  this OpenSpec change directory.
- Runtime: no vendored upstream code and no new binary dependency.
  Skills operate external tools (a Live2D rigging pipeline, a
  Live2D CLI harness, and an OBS MCP server) that the user installs
  separately; none of those tools were executed for this scaffold.
- Excluded by design: AGPL code from `langcore-live2d-studio`,
  vendored SMIX material, and any unverified HarDEA/SMIX capability
  claims.
