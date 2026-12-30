---
name: fieldcraft-mesh-hex
description: >
  Operate FieldCraft (external fieldcraft-cli binary / MCP) to mesh a CAD body:
  structured hex (extrude, sweep, revolve, mapped), tet4/tet10, partitioned cells,
  octree all-hex, edge seeds and size controls, mesh quality gate. Use when the user
  asks to hex mesh, tet mesh, mesh a part for FEA/CFD, or fix bad elements in FieldCraft.
---

# FieldCraft Mesh Hex Skill

Read and follow [`references/fieldcraft-mesh-hex/protocol.md`](../../references/fieldcraft-mesh-hex/protocol.md) (protocol SSOT). Scope: operate the external `fieldcraft-cli` (CLI scripts or MCP server) to open CAD geometry, generate a hex/tet mesh, seed and size it, and pass the certified quality check before any solve. This skill vendors no FieldCraft code; upstream docs are cited by path in the protocol.
