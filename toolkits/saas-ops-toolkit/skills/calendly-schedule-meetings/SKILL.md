---
name: calendly-schedule-meetings
description: >
  Operates Calendly scheduling through the Calendly API: read the current
  user, list event types and scheduled events, create scheduling links.
  Use when the user asks to book a meeting, list upcoming events, or make
  a booking link. Not for calendar strategy or availability policy.
---

# Calendly Schedule Meetings Skill — Multi-Tool Reference

Read and follow [`references/calendly-schedule-meetings/protocol.md`](../../references/calendly-schedule-meetings/protocol.md) (protocol SSOT). Scope: scheduling operations in Calendly only — event types, scheduled events, and scheduling links. Booking on behalf of a guest requires user approval of event type, invitee, and time first. Live proof is pending: no smoke test ran against a real Calendly account.
