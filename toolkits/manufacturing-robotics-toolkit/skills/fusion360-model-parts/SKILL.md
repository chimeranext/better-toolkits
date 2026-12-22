---
name: fusion360-model-parts
description: >
  Operate Autodesk Fusion 360 as an external tool through a
  verified third-party MCP server plus in-app add-in over the
  native Fusion 360 Python API (adsk) [L2] to create, inspect,
  and modify bodies and components. Use when the user asks to
  model a part in Fusion 360 or drive a live Fusion session from
  an agent. Not for generic solids with no Fusion deliverable
  (use solidcraft-model-parts [L1] first).
---

# Fusion 360 Model Parts Skill

Read and follow [`references/fusion360-model-parts/protocol.md`](../../references/fusion360-model-parts/protocol.md) (protocol SSOT). Tier: [L2] proprietary tool, third-party MCP server (`faust-machines/fusion360-mcp-server`, MIT, self-labelled beta) over the Fusion API. The live tool list at session start is authoritative; no smoke is claimed until a create-measure cycle runs on the operator machine.
