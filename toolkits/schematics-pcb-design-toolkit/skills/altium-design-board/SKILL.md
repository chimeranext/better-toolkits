---
name: altium-design-board
description: >
  Operate Altium Designer as an external tool through a verified
  third-party MCP server over its DelphiScript bridge [L2] to
  place schematic parts, assign footprints, place and route the
  board, pour zones, and pass ERC/DRC before fabrication export.
  Use when the user asks to design or edit a board in Altium
  Designer. Not for reference-only KiCad work (use
  pcbcraft-design-board [L1] first when no Altium deliverable
  exists).
---

# Altium Design Board Skill

Read and follow [`references/altium-design-board/protocol.md`](../../references/altium-design-board/protocol.md) (protocol SSOT). Tier: [L2] proprietary tool, third-party MCP server (`salitronic/eda-agent`, Apache-2.0) over a DelphiScript bridge in a live Altium session. The bridge warns that scripts can crash the host engine; work on a backup. No smoke is claimed until a read-inspect-edit-check cycle runs on the operator machine.
