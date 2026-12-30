# Proposal — OpenCode session history search skill

**Change:** `2026-12-22-opencode-db-search-skill`
**Domain:** `area:meta`

## Why

Recovering earlier work from a compacted session required ad-hoc Python snippets
against `~/.local/share/opencode/opencode.db` (2026-12-22: locating the Vertivo
bot-question work took several improvised queries). The session history is local
and structured, but no skill or script exists for it. Agents either give up or
write throwaway code, and throwaway code risks printing secrets stored in tool
outputs.

## What we will build

1. A shared skill `shared/skills/opencode-search-sessions/SKILL.md` (thin shim,
   SSS) with its protocol at
   `shared/references/opencode-search-sessions/protocol.md`.
2. A read-only script
   `shared/references/opencode-search-sessions/scripts/search_opencode_db.py`
   with subcommands:
   - `sessions [--since DATE] [--term T]` lists sessions with date, id, title.
   - `search TERM [--session ID]` groups matches by session with context.
   - `extract SESSION TERM...` shows the matching rows of one session.
   - `tables` prints the discovered schema.
3. Default secret redaction for token-like strings in output.
4. Unit tests on a fixture database: grouping, redaction, session filter, and
   the read-only guarantee (the database file is unchanged).

## Success criteria

- [ ] The script opens the database read-only and never writes (verified by
      hash before/after in the test).
- [ ] A search groups matches by session with title and date.
- [ ] Token-like strings are redacted by default.
- [ ] The skill is listed in `shared/package.json` (catalog check passes).
- [ ] Tests pass.

## Out of scope

- Writing to the database or deleting sessions (the `opencode session` CLI owns
  that).
- Other applications' databases.
- Cloud or remote sessions.
