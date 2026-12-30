---
name: opencode-search-sessions
description: >
  Search the local OpenCode session history database
  (~/.local/share/opencode/opencode.db) in read-only mode: list sessions by
  date, find which session discussed a term, and extract the matching rows of
  one session with context. Use when the user asks "where did we discuss X",
  "find that session", "which session had the Vertivo work", "search my
  OpenCode history", "busca en mis sesiones", "en qué sesión hablamos de X",
  or when compacted context must be recovered from the stored transcript.
---

# opencode-search-sessions

Read and follow [`shared/references/opencode-search-sessions/protocol.md`](../../references/opencode-search-sessions/protocol.md)
(protocol SSOT).

Script: `shared/references/opencode-search-sessions/scripts/search_opencode_db.py`
(`python3 … sessions|search|extract|tables`).
