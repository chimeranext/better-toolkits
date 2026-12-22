# obs-design-scenes — protocol

Tag: `[OBS]`. Adopts the scene-designer surface of
`ironystock/agentic-obs` (MIT) **via its MCP server**: an MCP
service in front of OBS Studio's WebSocket API, with tool families
for Scene, Recording, Streaming, Sources, Audio, Presets, and
Screenshot (macro-plan §12.4). This skill uses that server; it
does not reimplement it.

## When to use

- You need OBS scenes created, rearranged, or cleaned up:
  starting tracks, a main camera/avatar scene, BRB/intermission,
  ending screen, guest layout, vertical (9:16) variant.
- A scene collection exists in JSON and needs a designed structure
  (sources, layout, transitions) rather than manual clicking.
- You want screenshot evidence of a scene before going live.

## When not to use

- OBS is not installed or its WebSocket server is not enabled.
  Fix that first; no MCP call compensates for a missing OBS.
- You need audio mixing, preset management, or studio-mode
  operation. Those are sibling planned skills
  (`obs-operate-audio`, `obs-manage-presets`,
  `obs-operate-studio-mode`); this skill designs scenes and their
  sources/layouts only.
- You expected this repo to contain an OBS MCP server. It does
  not: the server is the upstream `agentic-obs` project, installed
  separately by the operator.

## Inputs

- OBS Studio running locally with the OBS WebSocket server enabled
  (its port/password belong in the operator's MCP configuration,
  never in this repo or in chat logs).
- The agentic-obs MCP server installed and reachable from the
  agent harness; its tool list is the authoritative command
  surface.
- A scene brief: canvas size(s), sources per scene (avatar model,
  game capture, browser/chat overlay, media), and the rundown of
  scenes the show needs (see `livestream-plan-stage`).

## Commands (MCP tool families, adopted not reimplemented)

Verify exact tool names from the connected MCP server's tool list
before calling anything; §12.4 verifies the families, not this
scaffold's session:

1. **Scene family** — list/create/duplicate/remove scenes, set the
   current scene.
2. **Sources family** — add/remove sources, set position/size/
   visibility within a scene.
3. **Screenshot family** — capture a scene render as evidence
   after changes.
4. **Recording/Streaming families** — read state only in this
   skill (is a test recording running?), unless the operator
   explicitly asks for a local test record as verification.

Rule: read-only calls first (list scenes/sources, get current
scene). Mutating calls follow the brief exactly, one scene at a
time, with a screenshot after each structural change.

## Steps

1. **Preflight.** Confirm OBS is running and the MCP server
   answers a harmless list call. Record OBS version and the MCP
   tool list in the session log. If either is unavailable, stop
   and report it; do not improvise a server.
2. **Inventory.** List existing scenes, sources, and transitions.
   Note what can be reused; scene collections are JSON-shaped
   data, so treat duplicates as files to diff, not memory.
3. **Design on paper first.** Write the target scene list:
   purpose, sources, layout coordinates (including a 9:16 variant
   if the show publishes verticals), and transition between
   scenes. Get human sign-off on layout before mutating OBS.
4. **Build.** Create/duplicate scenes via the Scene family; add
   sources via the Sources family; set geometry per the paper
   design. Prefer duplicating a known-good scene over building
   from scratch.
5. **Screenshot-check.** Capture each finished scene. Fix
   overlaps, off-canvas sources, and unreadable overlays from the
   screenshot, not from coordinates alone.
6. **Rehearse the flow.** Switch scenes in show order; confirm
   transitions and that audio sources ride along as expected
   (audio levels themselves are the audio skill's scope).
7. **Persist.** Save the scene collection from OBS itself so the
   design survives an OBS restart; export/backup the collection
   JSON under the operator's own version control.

## Verification

- MCP list calls return the designed scenes/sources; current
  scene matches the brief.
- Screenshot per scene inspected by a human (geometry errors are
  visible in renders, invisible in data dumps).
- Scene order walkthrough completes without missing-source or
  black-source errors.
- A local test recording (not a broadcast) plays back with the
  right scene visible — this is the Fase 4 smoke standard.
- None of the above was executed in this scaffold; the first real
  session is a smoke test and its log/screenshots are the evidence.

## Limits (honest)

- The MCP server, OBS, and obs-websocket are external moving
  parts. Tool names and OBS API behavior drift between versions;
  the connected server's own tool list always wins over this text.
- Scene design here stops at structure and layout. Mix levels,
  loudness, and live show-calling belong to sibling skills/human
  operation.
- Passwords and endpoints for the WebSocket connection are
  operator secrets. They never enter this repo, evidence files,
  or logs.
- Vertical/multi-destination output patterns are design intent
  recorded from public feature lists (see README SMIX note); they
  are not verified SMIX capabilities and are not claimed as such.

## License and attribution

Adopted via MCP from `ironystock/agentic-obs`, MIT License as
recorded in macro-plan §12.4. The server is operated as-is under
its own terms; this protocol is original text. Keep the upstream
MIT notice with any redistribution of adapted material. No
upstream server code is vendored or reimplemented here.
