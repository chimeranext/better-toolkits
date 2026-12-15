---
name: ableton-produce-music
description: >
  Produce and arrange music in Ableton Live through verified
  third-party MCP servers plus a Live MIDI Remote Script over the
  Python Live API [L2]: track and clip creation, MIDI editing,
  instrument and effect loading, arrangement, transport, and saved
  .als inspection. Use when the user asks to build or edit a track
  in Ableton Live. Not for video timelines (use filmcraft-edit-video
  [L1] when no Ableton deliverable exists).
---

# Ableton Produce Music Skill

Read and follow [`references/ableton-produce-music/protocol.md`](../../references/ableton-produce-music/protocol.md) (protocol SSOT). Tier: [L2] proprietary tool, third-party MCP server (`ahujasid/ableton-mcp`, MIT) with a Live Remote Script socket bridge; alternate `wstierhout/ableton-live-mcp` (MIT). Discovery before first mutation; no smoke is claimed until a build-save-inspect cycle runs on the operator machine.
