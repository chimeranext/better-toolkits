---
name: audition-mix-audio
description: >
  Mix and finish audio in Adobe Audition through a verified
  third-party MCP bridge over a CEP panel and ExtendScript [L2],
  with an ffmpeg audio lane for loudness, cleanup, ducking, and
  export checks. Use when the user asks to edit an Audition
  multitrack session (.sesx) or produce an Audition mix. Not for
  OSS-first audio post (use filmcraft-edit-video [L1] or ffmpeg
  first when no Audition deliverable exists).
---

# Audition Mix Audio Skill

Read and follow [`references/audition-mix-audio/protocol.md`](../../references/audition-mix-audio/protocol.md) (protocol SSOT). Tier: [L2] proprietary tool, third-party MCP bridge (`Brainferno/brainferno-mcp-bridge`, Apache-2.0) over a CEP panel plus ExtendScript in a live Audition session, with its ffmpeg lane as offline companion. Discovery before first mutation; no smoke is claimed until a mix-export-verify cycle runs on the operator machine.
