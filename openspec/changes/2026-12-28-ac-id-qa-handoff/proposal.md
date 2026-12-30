# Proposal — AC ids and generic QA handoff

**Change:** `2026-12-28-ac-id-qa-handoff`
**Domain:** `area:meta`
**Issue:** https://github.com/chimeranext/better-toolkits/issues/315

## Why

Bilingual Acceptance Criteria have no stable ids, so evidence comments cannot
map to a criterion. Teams that consume better-toolkits do not all have a QA
lead or a process-owned ready label. Linear web and mobile need a Markdown
bullet before the id.

## What

1. AC lines use `- AC-01 [ ]` (bullet, two-digit id, checkbox).
2. `detect.py` denies missing or duplicate ids.
3. A generic QA handoff stays on **In Review**, with optional assignee, label,
   and stage digest.

## Non-goals

- Consumer-specific ready labels or named QA assignees
- Changing RTRM exit (still **In Review**, never Done, never merge)

## Success criteria

- AC-01 [ ] Given a bilingual brief. When `detect.py` runs. Then `- AC-01 [ ]` items pass and `- [ ]` items fail.
- AC-02 [ ] Given `qa-handoff.md`. When a consumer omits `assigneeId`. Then the protocol keeps the current assignee.
