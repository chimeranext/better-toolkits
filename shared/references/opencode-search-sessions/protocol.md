# opencode-search-sessions — protocol

Search the local OpenCode session history when earlier context is gone:
a compacted conversation, another session, or a past week's work.

## Where the data is

`~/.local/share/opencode/opencode.db` (SQLite). Override with `--db` or
`OPENCODE_DB`. Relevant tables:

| Table | Holds |
| --- | --- |
| `session_v2` | one row per session: `id`, `title`, `directory`, `time_created` |
| `session_message` | one row per message: `session_id`, `type`, `seq`, `data` (JSON) |
| `session_part` | message parts (text, tool calls): `session_id`, `ordinal`, `data` |

The schema is OpenCode's, not ours: run `tables` first when a query looks
wrong, and treat a missing table as a skipped check, never as an error.

## Rules

1. **Read-only.** The script opens with `mode=ro`. Never write to the
   database, never delete sessions from here (the `opencode session` CLI
   owns that).
2. **Secrets stay out.** Tool outputs may contain credentials. Redaction is
   on by default; `--no-redact` needs a reason and must never paste its
   result into the repo, a commit, or a shared log.
3. **History is not ground truth for code.** Use it to find WHERE something
   happened, then verify against the repo or the file.
4. **Privacy.** The transcript is personal data; quote only what the task
  needs.

## Commands

```bash
S=shared/references/opencode-search-sessions/scripts/search_opencode_db.py

# schema first when something looks off
python3 "$S" tables

# sessions of the last days, or by title term
python3 "$S" sessions --since 2026-12-15
python3 "$S" sessions --term vertivo

# where was a topic discussed (grouped by session, date + title)
python3 "$S" search Vertivo
python3 "$S" search "job description" --session ses_d8899b303ffeJ1f2I3pNWfPTkQ

# pull the matching rows of one session with wide context
python3 "$S" extract ses_d8899b303ffeJ1f2I3pNWfPTkQ Vertivo "job description"
```

## Recovery pattern

1. `sessions --since <date>` to see what existed in the window.
2. `search <term>` to map the term to sessions.
3. `extract <session> <terms...>` and read the context.
4. Re-state the findings with their source session and date.

## Verification

`python3 shared/references/opencode-search-sessions/scripts/test_search_opencode_db.py`
covers grouping, redaction, the opt-out, the session restriction, the date
filter, graceful degradation, and the read-only guarantee (file hash
unchanged).
