---
name: pcbcraft-design-board
description: >
  Operate PCBCraft (tangency-labs/pcbcraft, MIT/Apache line only) via
  pcbcraft-cli MCP to design a board: place schematic parts, assign
  footprints, run the reviewed schematic-to-board sync (Update PCB),
  place and route copper, pour zones, and pass ERC and DRC. Use when
  asked to design a PCB in PCBCraft, assign a footprint, sync a
  schematic to a board, route tracks, or run design checks instead of
  reference-only KiCad guidance.
---

# PCBCraft Design Board Skill — Schematic to Checked Board via MCP

Read and follow [`references/pcbcraft-design-board/protocol.md`](../../references/pcbcraft-design-board/protocol.md) (protocol SSOT). Scope: operate the external `pcbcraft-cli mcp` binary (live desktop or headless session) for board setup, footprint assignment, reviewed sync, placement, routing, and ERC/DRC. The `pcbcraft-gpl` line stays excluded, and fabrication export lives in `pcbcraft-export-manufacturing`.
