---
name: gmail-recipe-create-filter
description: "Create a Gmail filter with the official gwscli: list/create label, create_filter with criteria/action JSON, verify with list_filters. Adapted from the community recipe for gwscli."
metadata:
  version: 1.0.0
  openclaw:
    category: "productivity"
    requires:
      bins:
        - gwscli
      skills:
        - gmail-howto
---

# gmail-recipe-create-filter — thin entry

Read and follow [`shared/references/gmail-recipe-create-filter/protocol.md`](../../references/gmail-recipe-create-filter/protocol.md) (protocol SSOT).

`create_filter` is a write action: confirm the exact criteria and action with the user before running.
