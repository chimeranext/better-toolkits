---
name: revit-model-bim
description: >
  Operate Autodesk Revit as an external tool through a verified
  third-party MCP gateway over the native Revit API [L2] to model
  and query BIM elements, views, schedules, and families. Use when
  the user asks to build or edit a Revit model, place walls, rooms,
  or families, or read elements from a .rvt project. Not for generic
  parametric parts (use solidcraft-model-parts [L1] first).
---

# Revit Model BIM Skill

Read and follow [`references/revit-model-bim/protocol.md`](../../references/revit-model-bim/protocol.md) (protocol SSOT). Tier: [L2] proprietary tool, third-party MCP bridge (`bimwright/rvt-mcp`, Apache-2.0) over the native Revit API. The bridge tool list at session start is authoritative; no smoke is claimed until a query-edit-verify cycle runs on the operator machine.
