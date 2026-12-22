# livestream-plan-stage — protocol

Tag: `[LIVE]`. Adapted in original text from the
`livestream-and-realtime` skill of `social-media-skills` (MIT),
whose planning frame is **STAGE** and whose stated honest limit
this protocol keeps verbatim in substance: the agent plans,
promotes, and repurposes — **the broadcast itself is human-native**.

## When to use

- A stream has a date, a topic, and a host, and needs a plan:
  rundown, promotion assets, rehearsal, and post-stream
  repurposing.
- You are producing a live show (`vtuber-produce-shows`) and need
  the per-stream planning layer only.
- A one-off or recurring stream needs the same shape every time
  (checklist discipline over improvisation).

## When not to use

- You want the agent to go live, hold the broadcast, or speak for
  the host on stream. It cannot and must not: broadcasting is a
  human-native act in a human's own account, on their own
  connection, with their own voice/avatar operation.
- Scenes/layout are the problem. Use `obs-design-scenes`.
- Post-stream editing/clipping is the deliverable. That work
  belongs to `content-creator-toolkit` `[CON]`; this skill emits
  the handoff (ISO recording + transcript), it does not edit.

## Inputs

- Show definition: title, topic/format, host, platform, scheduled
  date/time and duration, guests if any.
- The STAGE frame (schedule, theme/run-through, assets,
  go-live/run-of-show execution, extend/repurpose after) as
  recorded in macro-plan §12.4. If the upstream skill's exact
  STAGE letter expansion is needed as a quotation, read the
  upstream file in the operator's workspace and cite it there;
  this scaffold does not assert an expansion it did not verify.
- Platform rules that apply to this stream (title/category
  policy, music licensing, guest consent).

## Commands

This is a planning protocol, not a tool-operation skill. Its
"commands" are document-producing steps the agent performs with
ordinary file/markdown tooling:

- Draft the rundown (timed segments, owner per segment).
- Draft promotion copy/assets list from the show definition.
- Emit the rehearsal checklist and the go/no-go gate.
- Emit the post-stream repurpose brief for `[CON]`.

No platform CLI, API, or broadcaster integration is invoked or
claimed by this skill. Scheduling inside a platform remains a
human action in that platform's own UI unless a separately
verified integration exists.

## Steps

### 1. Schedule and define

Fix date/time/platform/duration; write the one-sentence promise
of the stream (what a viewer gets and why now). Confirm the host
and any guest can actually make it; a plan built on an unconfirmed
guest is fiction.

### 2. Theme and run-through

Break the duration into timed segments (cold open, main topic
blocks, guest/drops, breaks, close). Assign each segment an
owner and a fallback if it runs long or fails. Mark the segments
that need OBS scenes so `obs-design-scenes` can build them.

### 3. Assets and promotion

List everything the stream needs before air: scenes, overlays,
title/thumbnail text, social announcement copy, sponsor/disclosure
lines. Produce the announcement draft; publishing it is a human
or `revenue-growth-toolkit` social-publishing action, not assumed
here.

### 4. Go-live run-of-show (human-native broadcast)

The host (human) goes live. The agent's role before and during:
rehearsal checklist completed, scene walkthrough done, chat/moderation
plan ready, contingency lines written (tech failure, guest no-show,
topic pivot). During the stream the agent may assist off-air
(timing notes, segment reminders); it does not operate the
broadcast account.

### 5. Extend and repurpose after

Close the loop within 24 hours: confirm the ISO recording and
transcript exist (the `[VTU]` side of the handoff), write the
repurpose brief (candidate clips with timestamps, quotes, chapter
list) for `[CON·CLP]`, and log what deviated from the rundown so
the next plan improves.

## Verification

- Rundown exists with times summing to the scheduled duration.
- Every segment has an owner and a named fallback.
- Rehearsal checklist signed off by the host before air.
- Post-stream: ISO recording + transcript confirmed on disk;
  repurpose brief delivered with timestamps.
- These are document/state checks. No broadcast was executed or
  simulated by this scaffold, and none is claimed.

## Limits (honest)

- **The broadcast is human-native.** This skill plans and
  supports; a human performs live, in their own account. Any
  wording that implies agent-operated broadcasting is a defect.
- Platform mechanics (scheduling UI, category rules, monetization
  gates) change without notice and are not enumerated here; the
  host confirms them in the platform at planning time.
- STAGE letter expansion is upstream text; §12.4 verified the
  frame name and its agenda/promote/repurpose scope, not a
  verbatim expansion. This protocol therefore works with the
  five planning moves above and flags the quote-verification
  step instead of inventing an acronym.
- Audience outcomes (concurrent viewers, retention) are not
  promised by planning. Measure them in platform analytics after.

## License and attribution

Adapted (planning frame, original wording) from
`social-media-skills/skills`, `livestream-and-realtime` skill,
MIT License as recorded in macro-plan §12.4. Keep the upstream
MIT notice with any redistribution of adapted material. No
upstream text is copied in this protocol.
