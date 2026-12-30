---
name: fieldcraft-verify-oracle
description: >
  Verify a FieldCraft result against the upstream V&V oracle (docs/oracle.md):
  closed-form theory, patch tests and published benchmarks (NAFEMS, MacNeal-Harder,
  Scordelis-Lo) with a stated tolerance per quantity. Use when the user asks to
  validate, benchmark or cross-check a FieldCraft mesh or solve.
---

# FieldCraft Verify Oracle Skill

Read and follow [`references/fieldcraft-verify-oracle/protocol.md`](../../references/fieldcraft-verify-oracle/protocol.md) (protocol SSOT). Scope: pick an oracle case with its reference value and tolerance, reproduce the quantity in FieldCraft, and report pass/fail with the error. This skill vendors no FieldCraft code; upstream docs are cited by path in the protocol.
