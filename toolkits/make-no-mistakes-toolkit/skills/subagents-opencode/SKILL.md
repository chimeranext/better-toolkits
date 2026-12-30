---
name: subagents-opencode
description: Desarrollo dirigido por subagents en el harness OpenCode (patrón agnóstico, inspirado en superpowers y en herdr-orchestration), ejecutado con workers headless independientes (`opencode run --standalone --auto --model ...`, flags de `run` explícitamente NO de la TUI) — despachar implementers frescos por tarea, task review, fix loop y ledger (preflight, lanzamiento headless, packets de delegación, tracking por proceso, verificación, retire, plan-first). Use when executing an implementation plan with independent tasks from OpenCode, delegating to parallel agents, or mentions "subagent-driven development", "multi-agent", "herdr", "herdr-orchestration".
---

# /subagents-opencode

Read and follow [`references/subagents-opencode/protocol.md`](../../references/subagents-opencode/protocol.md) (protocol SSOT). Scope: Patrón agnóstico de subagent-driven development (controlador + implementer + reviewer + ledger) para el harness OpenCode; los **workers headless** (`opencode run --standalone --model ...`) son el mecanismo para procesos independientes...
