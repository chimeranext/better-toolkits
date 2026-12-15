---
name: gwscli-shared
description: "Google Workspace CLI (gwscli): Shared patterns for authentication, command discovery, global flags, and output formatting. Adapted from the community gws skills for the official gwscli binary."
metadata:
  version: 1.0.0
  openclaw:
    category: "productivity"
    requires:
      bins:
        - gwscli
    cliHelp: "gwscli --help"
---

# gwscli-shared — thin entry

Read and follow [`shared/references/gwscli-shared/protocol.md`](../../references/gwscli-shared/protocol.md) (protocol SSOT).

Official `gwscli` only (community `gws` binary not required). Load this before the other gws-* skills for auth, discovery, and safety rules.
