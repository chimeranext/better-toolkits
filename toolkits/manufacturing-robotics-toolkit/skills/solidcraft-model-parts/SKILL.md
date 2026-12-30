---
name: solidcraft-model-parts
description: >
  Operate SolidCraft (external solidcraft-cli binary / MCP) to model parametric
  parts: sketch, extrude, revolve, holes, fillets, patterns and parameters,
  with measure and interference checks before save or export. Use when the user
  asks to model a part, bracket, plate or enclosure in SolidCraft, or to fix a
  SolidCraft feature that fails.
---

# SolidCraft Model Parts Skill

Read and follow [`references/solidcraft-model-parts/protocol.md`](../../references/solidcraft-model-parts/protocol.md) (protocol SSOT). Scope: operate the external `solidcraft-cli` (CLI scripts or MCP server) to plan a part as numbers, build it in batches, and verify every stage with `measure` before save or export. This skill vendors no SolidCraft code; upstream docs are cited by path in the protocol.
