---
name: cadence-design-board
description: >
  Operate Cadence OrCAD Capture and Allegro PCB Editor as
  external tools through a verified third-party MCP server over
  Tcl/DBO and SKILL bridges inside the live GUI [L2] to inspect
  and edit schematics and boards, run checks, and save verified
  designs. Use when the user asks to work in Allegro or OrCAD
  Capture. Not for greenfield boards with no Cadence deliverable
  (use pcbcraft-design-board [L1] first).
---

# Cadence Design Board Skill

Read and follow [`references/cadence-design-board/protocol.md`](../../references/cadence-design-board/protocol.md) (protocol SSOT). Tier: [L2] proprietary tool, third-party MCP server (`boooomkoko/boomflow-cadence-mcp`, MIT) over in-GUI Tcl/DBO and SKILL bridges. Windows/Cadence SPB only; a live GUI session is required. No smoke is claimed until an inspect-edit-check-save cycle runs on the operator machine.
