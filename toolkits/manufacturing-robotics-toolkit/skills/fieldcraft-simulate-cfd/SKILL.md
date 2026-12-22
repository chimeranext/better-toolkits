---
name: fieldcraft-simulate-cfd
description: >
  Operate FieldCraft CFD (external fieldcraft-cli binary / MCP): lattice-Boltzmann
  D3Q19 flow on a uniform grid, body-fitted finite-volume fluid regions, boundary
  conditions, Smagorinsky/Vreman turbulence and LES wall models, free-surface flow.
  Use when the user asks to run CFD, simulate flow past a body, or set up a fluid
  step in FieldCraft.
---

# FieldCraft Simulate CFD Skill

Read and follow [`references/fieldcraft-simulate-cfd/protocol.md`](../../references/fieldcraft-simulate-cfd/protocol.md) (protocol SSOT). Scope: build and solve a FieldCraft fluid step (lattice-Boltzmann domain or finite-volume region, boundary conditions, turbulence choice) with the external `fieldcraft-cli` or its MCP server, then probe forces and fields. Pair with `fieldcraft-mesh-hex` for finite-volume meshes and `fieldcraft-verify-oracle` for a benchmark check. This skill vendors no FieldCraft code; upstream docs are cited by path in the protocol.
