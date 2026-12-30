---
name: solidworks-model-parts
description: >
  Operate SOLIDWORKS as an external tool through a verified
  third-party MCP/automation toolkit over the native SOLIDWORKS
  COM API [L2] to build and check parts, sketches, features,
  drawings, and exports on Windows. Use when the user asks to
  model a part in SOLIDWORKS, drive SOLIDWORKS from an agent, or
  fix a SOLIDWORKS feature. Not for generic solids with no
  SOLIDWORKS deliverable (use solidcraft-model-parts [L1] first).
---

# SOLIDWORKS Model Parts Skill

Read and follow [`references/solidworks-model-parts/protocol.md`](../../references/solidworks-model-parts/protocol.md) (protocol SSOT). Tier: [L2] proprietary tool, third-party MCP toolkit (`wzyn20051216/solidworks-automation-skill`, MIT) over the SOLIDWORKS COM API. Windows only. The live tool catalogue at session start is authoritative; no smoke is claimed until a build-verify cycle runs on the operator machine.
