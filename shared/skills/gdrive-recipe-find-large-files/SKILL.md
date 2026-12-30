---
name: gdrive-recipe-find-large-files
description: "Find the largest Google Drive files consuming storage quota, adapted for the official gwscli (no quotaBytesUsed ordering — enumerated workaround with explicit limits)."
metadata:
  version: 1.0.0
  openclaw:
    category: "productivity"
    requires:
      bins:
        - gwscli
      skills:
        - gdrive-howto
---

# gdrive-recipe-find-large-files — thin entry

Read and follow [`shared/references/gdrive-recipe-find-large-files/protocol.md`](../../references/gdrive-recipe-find-large-files/protocol.md) (protocol SSOT).

Confirm candidates with the user before any trash action. For account-wide rankings prefer the google-multi-workspace MCP Drive/Gmail listings.
