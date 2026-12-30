---
name: airtable-manage-bases
description: >
  Operates Airtable bases through the Airtable Web API: list bases and
  tables. Read, create, update and delete records. Use when the user asks
  to add, change, or delete a record in an Airtable base, or to list what
  a base contains. Not for base schema design decisions or reporting.
---

# Airtable Manage Bases Skill — Multi-Tool Reference

Read and follow [`references/airtable-manage-bases/protocol.md`](../../references/airtable-manage-bases/protocol.md) (protocol SSOT). Scope: record operations in Airtable only — bases, tables, and records. Delete requires the exact record ID from a fresh read. Write calls require user approval of the exact payload, then a read-back. Live proof is pending: no smoke test ran against a real Airtable account.
