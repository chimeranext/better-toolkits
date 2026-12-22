---
name: autocad-draft-2d
description: >
  Draft and edit 2D CAD drawings in Autodesk AutoCAD or AutoCAD LT
  through verified third-party MCP servers over AutoLISP, COM, or
  headless DXF [L2]: layers, entities, blocks, dimensions, and
  DWG/DXF export with read-back verification. Use when the user asks
  for a DWG/DXF deliverable or an AutoCAD drawing edit. Not for
  parametric 3D parts or OSS-first DXF drafting (use the [L1]
  opencadstudio-draft-dwg or solidcraft-model-parts first).
---

# AutoCAD Draft 2D Skill

Read and follow [`references/autocad-draft-2d/protocol.md`](../../references/autocad-draft-2d/protocol.md) (protocol SSOT). Tier: [L2] proprietary tool, third-party MCP servers (`puran-water/autocad-mcp` MIT over AutoLISP File IPC plus ezdxf, alternate `U-C4N/Autocad-MCP` MIT over COM plus ezdxf). Runtime tool discovery before first mutation; no smoke is claimed until a draft-edit-read-back cycle runs on the operator machine.
