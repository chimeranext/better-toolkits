---
name: nocrm-manage-pipeline
description: >
  Operates NoCRM lead records through the NoCRM API: list leads, read one
  lead, create and update lead records, and move a lead to a named
  pipeline step. Use when the user asks to add a lead, change a lead
  record, or move a lead in the pipeline. Not for pipeline coverage,
  forecast, or velocity analysis.
---

# NoCRM Manage Pipeline Skill — Multi-Tool Reference

Read and follow [`references/nocrm-manage-pipeline/protocol.md`](../../references/nocrm-manage-pipeline/protocol.md) (protocol SSOT). Scope: lead record operations in NoCRM only. Pipeline health analysis stays upstream in `revenue-ops`. A step move requires a fresh read and user approval of the exact target step first, then a read-back. Live proof is pending: no smoke test ran against a real NoCRM account.
