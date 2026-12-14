---
name: design-system-analyzer
description: >
  Auto-activates when the user discusses design system gap analysis, component
  catalogs, or cross-referencing their project against a design system.
  Works for Flutter projects and for Vite projects (React, Vue, Svelte, Solid, vanilla).
  Triggers on: "design system gap", "component catalog", "what components am I missing",
  "Material 3 components", "Bootstrap 5 components", "shadcn components", "cross-reference design system",
  "compare against Carbon", "what widgets does Primer have that I don't", "design token audit",
  "missing UI primitives".
  Do NOT trigger for: generating specific feature components (use /atomic-design-toolkit:generate),
  or general framework development questions.
---

# Design System Analyzer

Read and follow [`references/design-system-analyzer/protocol.md`](../../references/design-system-analyzer/protocol.md) (protocol SSOT). Scope: You detected that the user wants to compare their project against a design system's component catalog.
