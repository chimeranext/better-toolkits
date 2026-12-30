---
name: resolve-open-questions
description: >
  Sweeps the current session for every open question, pending decision, or
  buried "¿querés que...?" and resolves them through structured ask batches
  (AskUserQuestion on Claude Code, AskQuestion on Cursor — options +
  recommendation) instead of prose. Use when the user asks to "resolve open
  questions", "usemos AskUserQuestion", "usemos AskQuestion",
  "/resolve-open-questions", "qué decisiones están pendientes", or when a work
  session has accumulated multiple unanswered decision points that block
  execution. Do NOT trigger during active socratic investigation (the user
  wants evidence + recommendation in prose there), for plan-approval (use
  ExitPlanMode / Cursor plan approval), or when there is exactly one trivially
  obvious next step.
---

# /resolve-open-questions — decisiones pendientes → ask estructurado

Read and follow [`references/resolve-open-questions/protocol.md`](../../references/resolve-open-questions/protocol.md) (protocol SSOT). Scope: Skill que convierte el "final de reporte con preguntas enterradas en prosa" en una ronda estructurada de decisiones.
