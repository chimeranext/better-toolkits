---
name: pcbcraft-export-manufacturing
description: >
  Export and verify manufacturing files from a DRC-checked PCBCraft
  board (tangency-labs/pcbcraft, MIT/Apache line only) via
  pcbcraft-cli MCP: Gerber X2 and optional Gerber X3 assembly layers,
  Excellon drills, IPC-D-356A test netlist, BOM and placement CSVs,
  assembly variants and profiles, assembly drawing PDF, and
  connectivity verification of the exported files. Use when asked to
  export Gerbers, generate a BOM or pick-and-place file, or verify a
  fabrication package from PCBCraft.
---

# PCBCraft Export Manufacturing Skill — Fabrication and Assembly Outputs via MCP

Read and follow [`references/pcbcraft-export-manufacturing/protocol.md`](../../references/pcbcraft-export-manufacturing/protocol.md) (protocol SSOT). Scope: run the export preconditions gate, generate the fabrication package and BOM/placement files through the external `pcbcraft-cli mcp` binary, and verify the exported file set before handoff. The `pcbcraft-gpl` line stays excluded, and board design lives in `pcbcraft-design-board`.
