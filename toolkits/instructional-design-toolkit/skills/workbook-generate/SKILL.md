---
name: workbook-generate
description: >
  Interactive course workbook design system — turns a course's text classes into one
  standalone, accessible, interactive HTML explainer (a navigable document chunked by
  module, Articulate-Rise lesson model; stepped mode for screen-recording).
  Defines the curated component kit, the content-shape -> component mapping rules,
  the accessibility contract, and the consumer-spec (instruction-bundle-spec.yaml)
  consumption + graceful-degrade rules. Consumer plugins own the brand tokens and the
  component vocabulary via their `workbooks` spec section; this skill stays voice-neutral.
triggers:
  - workbook
  - interactive workbook
  - course workbook
  - generate workbook
  - rise
  - interactive explainer
---

# Interactive Workbook Design Knowledge Base

Read and follow [`references/workbook-generate/protocol.md`](../../references/workbook-generate/protocol.md) (protocol SSOT). Scope: This skill encodes the design system for **interactive course workbooks** — a single, standalone, self-contained HTML artifact that renders a whole course's...
