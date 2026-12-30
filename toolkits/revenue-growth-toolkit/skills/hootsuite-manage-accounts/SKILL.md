---
name: hootsuite-manage-accounts
version: 1.0.0
description: >
  Hootsuite developer platform: organization/member OAuth2 grants,
  /v1/socialProfiles resolution, POST /messages scheduling, approval
  flow, rate-limit quota headers. Use when the user asks to "manage
  Hootsuite accounts", "schedule with Hootsuite API", "list social
  profiles in Hootsuite", "administrar cuentas de Hootsuite",
  "/hootsuite-accounts", or needs profiles resolved before scheduling.
---

# Hootsuite Manage Accounts — Profiles and Messages

Read and follow [`references/hootsuite-manage-accounts/protocol.md`](../../references/hootsuite-manage-accounts/protocol.md) (protocol SSOT). Scope: this skill resolves Hootsuite social profiles and schedules approved messages. Every POST /messages call requires explicit human confirmation of profile, text, and time first.
