---
name: fieldcraft-solve-fea
description: >
  Operate FieldCraft FEA (external fieldcraft-cli binary / MCP): materials, sections,
  supports, loads, contact, and steps — linear static, nonlinear static, implicit and
  explicit dynamics, frequency, buckling, heat transfer and thermal stress. Use when
  the user asks to run FEA, solve a structural or thermal step, or set up a FieldCraft
  analysis model.
---

# FieldCraft Solve FEA Skill

Read and follow [`references/fieldcraft-solve-fea/protocol.md`](../../references/fieldcraft-solve-fea/protocol.md) (protocol SSOT). Scope: build a FieldCraft structural/thermal model (material, section, boundary conditions, loads, step) and solve it with the external `fieldcraft-cli` or its MCP server, then probe results. Pair with `fieldcraft-mesh-hex` for the mesh and `fieldcraft-verify-oracle` for a benchmark check. This skill vendors no FieldCraft code; upstream docs are cited by path in the protocol.
