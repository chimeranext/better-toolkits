---
name: buffer-schedule-posts
version: 1.0.0
description: >
  Buffer GraphQL API scheduling: organizations, channels, createPost
  with customScheduled dueAt or addToQueue. Use when the user asks to
  "schedule a post in Buffer", "Buffer API", "programar post en
  Buffer", "publicar a las 9am", "/buffer-schedule", or needs an
  approved post placed into a Buffer channel queue or exact time.
  Organic publishing schedules only — paid media stays in media-plan.
---

# Buffer Schedule Posts — GraphQL Scheduling

Read and follow [`references/buffer-schedule-posts/protocol.md`](../../references/buffer-schedule-posts/protocol.md) (protocol SSOT). Scope: this skill schedules approved posts into Buffer channels. Every createPost mutation requires explicit human confirmation of channel, text, and time first.
