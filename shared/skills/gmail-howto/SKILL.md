---
name: gmail-howto
description: "Gmail with the official Google Workspace CLI (gwscli): search threads, read messages, manage labels and filters, trash. Adapted from the community gws-gmail skill for gwscli commands."
metadata:
  version: 1.0.0
  openclaw:
    category: "productivity"
    requires:
      bins:
        - gwscli
    cliHelp: "gwscli gmail --help"
---

# gmail-howto — thin entry

Read and follow [`shared/references/gmail-howto/protocol.md`](../../references/gmail-howto/protocol.md) (protocol SSOT).

Official `gwscli gmail` commands only. For bulk mail audits or batch trash by id list, prefer the google-multi-workspace MCP tools (`gmail_search_summary`, `gmail_trash_messages`).
