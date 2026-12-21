---
name: gdrive-howto
description: "Google Drive with the official Google Workspace CLI (gwscli): search/list files, metadata, upload, download, trash. Adapted from the community gws-drive skill for gwscli commands."
metadata:
  version: 1.0.0
  openclaw:
    category: "productivity"
    requires:
      bins:
        - gwscli
    cliHelp: "gwscli drive --help"
---

# gdrive-howto — thin entry

Read and follow [`shared/references/gdrive-howto/protocol.md`](../../references/gdrive-howto/protocol.md) (protocol SSOT).

Official `gwscli drive` commands only. No size ordering exists in the official surface; see gdrive-recipe-find-large-files for limits.
