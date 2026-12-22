---
name: clickup-manage-tasks
description: >
  Operates ClickUp tasks through the ClickUp API: list teams, spaces and
  lists. Read, create, update and close tasks. Use when the user asks to
  create or change a task in ClickUp, or to list tasks in a space or list.
  Not for sprint prioritization or revenue pipeline analysis.
---

# ClickUp Manage Tasks Skill — Multi-Tool Reference

Read and follow [`references/clickup-manage-tasks/protocol.md`](../../references/clickup-manage-tasks/protocol.md) (protocol SSOT). Scope: record operations in ClickUp only — teams, spaces, lists, and tasks. Prioritization and pipeline health stay upstream in `revenue-growth-toolkit`. Write calls require user approval of the exact payload, then a read-back. Live proof is pending: no smoke test ran against a real ClickUp account.
