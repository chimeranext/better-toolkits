---
name: gmail-triage
description: "Gmail unread triage with the official gwscli: thread summary for an unread query. Adapted from the community gws-gmail-triage (+triage) skill for gwscli search_threads."
metadata:
  version: 1.0.0
  openclaw:
    category: "productivity"
    requires:
      bins:
        - gwscli
    cliHelp: "gwscli gmail search_threads --help"
---

# gmail-triage — thin entry

Read and follow [`shared/references/gmail-triage/protocol.md`](../../references/gmail-triage/protocol.md) (protocol SSOT).

Read-only triage via `gwscli gmail search_threads`. For exact per-sender unread message counts, use the google-multi-workspace MCP `gmail_search_summary`.
