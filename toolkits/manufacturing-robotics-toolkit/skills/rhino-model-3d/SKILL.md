---
name: rhino-model-3d
description: >
  Operate Rhinoceros 3D as an external tool through a verified
  third-party MCP server over Rhino's Python/RhinoCommon surface
  [L2] to create and inspect curves, surfaces, meshes, booleans,
  layers, blocks, and views. Use when the user asks to model in
  Rhino, generate geometry by script, or read a .3dm scene. Not
  for VisualARQ BIM objects (use visualarq-coordinate-bim [L3]).
---

# Rhino Model 3D Skill

Read and follow [`references/rhino-model-3d/protocol.md`](../../references/rhino-model-3d/protocol.md) (protocol SSOT). Tier: [L2] proprietary tool, third-party MCP server (`quocvibui/rhino3d-mcp`, MIT) over Rhino 8 Python. The live tool list at session start is authoritative; no smoke is claimed until a create-measure cycle runs on the operator machine.
