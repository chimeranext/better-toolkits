#!/usr/bin/env bash
# check-mcp-status.sh — fail when any canonical local MCP server is dead.
#
# Two independent signals:
#   1. Spawn probes (primary, session-independent): every workspace MCP
#      server under the installed destination is started with a closed
#      stdin and must exit 0. This works even when no OpenCode session
#      or background service is running — the previous session-list-only
#      check went vacuous (empty output = skip) exactly when the session
#      had died, which is when the signal matters most.
#   2. Session list (secondary): `opencode mcp list` Error lines fail;
#      `needs authentication` only warns.
#
# Why: local MCP servers spawn per session directory and are not
# auto-respawned by `opencode reload`; dead ones lazy-reconnect on
# their next tool call only when the resolved command works. A dead
# server is a Jidoka stop at the resolution source, not a retry.
#
# Exit codes: 0 = all probed servers start (or stack absent: skip),
# 1 = at least one server in Error or failing its spawn probe.
# stderr is never discarded: probe and list errors flow to the terminal.
set -u

FAIL=0

# ── Signal 1 (primary): direct spawn probes against installed copies ─────
DEST="${MCP_HEALTH_DEST:-$HOME/.agents/mcp}"
if [ ! -d "$DEST" ]; then
    echo "check-mcp-status: installed MCP destination absent ($DEST) — skip spawn probes"
else
    for folder in a2a-bridge google-workspace-apps linear-multi-workspace notion-multi-workspace posthog-multi-workspace slack-multi-workspace stitch-multi-workspace; do
        srv="$DEST/$folder/server.js"
        if [ ! -f "$srv" ]; then
            echo "check-mcp-status: FAIL missing installed server $srv"
            FAIL=1
            continue
        fi
        if printf '' | timeout 15 node "$srv"; then
            echo "check-mcp-status: probe OK $folder"
        else
            echo "check-mcp-status: FAIL spawn probe $folder ($srv)"
            FAIL=1
        fi
    done
    ads_srv="$DEST/social-media-ads-mcp/src/server.ts"
    if [ ! -f "$ads_srv" ]; then
        echo "check-mcp-status: FAIL missing installed server $ads_srv"
        FAIL=1
    elif printf '' | timeout 30 npx -y tsx "$ads_srv"; then
        echo "check-mcp-status: probe OK social-media-ads-mcp"
    else
        echo "check-mcp-status: FAIL spawn probe social-media-ads-mcp ($ads_srv)"
        FAIL=1
    fi
fi

# ── Signal 2 (secondary): live session state, when available ─────────────
FOUND=$(command -v opencode || true)
if [ -z "$FOUND" ]; then
    echo "check-mcp-status: opencode not on PATH — session signal skipped"
else
    OUT=$(timeout 90 opencode mcp list) || true
    if [ -z "$OUT" ]; then
        echo "check-mcp-status: session list empty (no live session?) — spawn probes above are authoritative"
    else
        printf '%s\n' "$OUT"
        if printf '%s\n' "$OUT" | grep -q "needs authentication"; then
            echo "check-mcp-status: warning: a server needs authentication (sign in via /mcps) — not a failure"
        fi
        ERR_LINES=$(printf '%s\n' "$OUT" | grep -E " Error( |$)" || true)
        if [ -n "$ERR_LINES" ]; then
            echo "check-mcp-status: FAIL — servers in Error state in the live session:"
            printf '%s\n' "$ERR_LINES"
            FAIL=1
        fi
    fi
fi

if [ "$FAIL" -ne 0 ]; then
    echo "check-mcp-status: FAIL — fix the resolution source first (commands must point at working installed copies), then reconnect via /mcps or restart the session. A reload alone does not respawn dead processes."
    exit 1
fi
echo "check-mcp-status: OK (spawn probes pass, no servers in Error)"
