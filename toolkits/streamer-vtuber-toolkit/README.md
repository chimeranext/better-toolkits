# Streamer VTuber Toolkit

Live-production toolkit for VTubers and streamers `[VTU]`: turn a
character illustration into a rigged Live2D model, manage Live2D
models through a CLI harness, design OBS scenes through an MCP
server, plan a livestream, and produce a VTuber show end to end.
This toolkit **produces live**; it does not edit recorded video.

## Boundary with content-creator-toolkit

- Post-production — editing, clipping, shorts, captions — belongs
  to the planned `content-creator-toolkit` `[CON]` (recorded/post
  content). It is not duplicated here.
- The live-to-clip handoff is explicit: this toolkit emits an ISO
  recording (one file per source) plus a transcript; `[CON·CLP]`
  consumes that pair and produces clips.
- Social publishing strategy already lives in
  `revenue-growth-toolkit`; this toolkit references it instead of
  restating it.

## SMIX note (commercial reference only)

SMIX is a commercial Windows switcher (listed at US$49 in the
macro-plan). It appears here only as a **commercial reference**
for switcher patterns worth documenting later — multi-destination
16:9 + 9:16 output, MultiCorder ISO recording, remote guests,
clip editor. Nothing SMIX is vendored, no SMIX capability beyond
its public feature list is claimed, and no skill in this toolkit
operates SMIX. HarDEA integrations are likewise not claimed: the
macro-plan records only catalog-shell evidence for HarDEA, so
`vtuber-operate-avatar` stays blocked until real guide text is
available.

## Skills

| Skill | Tag | What it does |
|---|---|---|
| `live2d-rig-from-image` | `[L2D·IMG]` | Rig a Live2D model from a layered illustration/PSD and export loadable artifacts |
| `live2d-manage-models` | `[L2D·OPS]` | Inspect, validate, edit, lint, and deploy Live2D models with the 42-command CLI harness |
| `obs-design-scenes` | `[OBS]` | Design OBS scenes and scene collections through the agentic-obs MCP server |
| `livestream-plan-stage` | `[LIVE]` | Plan a stream with the STAGE frame; the broadcast itself is human-native |
| `vtuber-produce-shows` | `[VTB·SKL]` | Produce VTuber shows across speaking, streaming, editing handoff, planning, and copyright |

## Layout

- `skills/<name>/SKILL.md` — thin SSS shims (frontmatter + protocol pointer)
- `references/<name>/protocol.md` — protocol SSOT per skill (when to use, inputs/commands, steps, verification, honest limits, license/attribution)

## Honest status

This is a scaffold (v0.1.0). External tools are operated, not
vendored, and their smokes (a loadable `.moc3`, OBS controlled over
MCP, a local test recording) are pending Fase 4 follow-up work —
see each protocol's limits section. AGPL code from
`langcore-live2d-studio` is deliberately excluded.
