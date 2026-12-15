#!/usr/bin/env bash
# check-mcp-status.sh — fail when `opencode mcp list` reports Error.
#
# Why: local MCP servers spawn per session directory and are not
# auto-respawned by `opencode reload`; dead ones only lazy-reconnect
# on their next tool call when the resolved command works. A dead
# server surfacing in the UI is therefore a resolution problem to
# fix first (Jidoka), not a retry problem. This gate makes it loud
# at dogfood and pre-push time instead of whenever a human happens
# to open /mcps.
#
# Exit codes: 0 = all connected (or opencode absent / list empty:
# skip with a warning), 1 = at least one server in Error.
# `needs authentication` is a warning, never a failure.
# stderr is never discarded: opencode errors flow to the terminal.
set -u

FOUND=$(command -v opencode || true)
if [ -z "$FOUND" ]; then
    echo "check-mcp-status: opencode not on PATH — skip"
    exit 0
fi

OUT=$(timeout 90 opencode mcp list) || true
if [ -z "$OUT" ]; then
    echo "check-mcp-status: empty list output — skip (background service unreachable?)"
    exit 0
fi

printf '%s\n' "$OUT"

if printf '%s\n' "$OUT" | grep -q "needs authentication"; then
    echo "check-mcp-status: warning: a server needs authentication (sign in via /mcps) — not a failure"
fi

ERR_LINES=$(printf '%s\n' "$OUT" | grep -E " Error( |$)" || true)
if [ -n "$ERR_LINES" ]; then
    echo "check-mcp-status: FAIL — servers in Error state:"
    printf '%s\n' "$ERR_LINES"
    echo "Remedy: fix the resolution source first (config commands must point at working installed copies), then reconnect via /mcps or restart the session. A reload alone does not respawn dead processes."
    exit 1
fi

echo "check-mcp-status: OK (no servers in Error)"
