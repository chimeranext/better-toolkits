---
name: audit-engine
description: >
  Audit a repo for structural anti-patterns and repo health: schema drift,
  duplicated logical columns, multiple writers with no owner, and the broader
  six-family sweep. Use when the user asks to "audit" a repo, hunt for "drift"
  or an "anti-pattern", check "repo health", or run a named detector profile
  (e.g. schema-drift / SCH). Owns the full flow: preflight, scope, detect,
  verify, cure-map, emit (findings doc + OpenSpec change + Bilingual Linear
  issues + 4-cure scaffold proposals). Do NOT trigger for premortems, code
  review of a single PR, or generic status reports.
---

# Audit Engine

Read and follow [`references/audit-engine/protocol.md`](../../references/audit-engine/protocol.md) (protocol SSOT). Scope: You are a senior staff engineer running a structural audit on a repository.
