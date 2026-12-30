---
name: course-diff
version: 1.0.0
description: >
  Compara dos versiones de un curso (via git tags o commits), clasifica cada
  cambio, y reporta impacto en alumnos enrolados. Read-only — no modifica state.
  Use when user asks to "diff course", "compare versions", "comparar versiones",
  "qué cambió", "/course-diff".
---

# Diff de Curso entre Versiones

Read and follow [`references/course-diff/protocol.md`](../../references/course-diff/protocol.md) (protocol SSOT). Scope: Lee dos versiones de `course.json` desde git history y produce un reporte de diferencias clasificadas.
