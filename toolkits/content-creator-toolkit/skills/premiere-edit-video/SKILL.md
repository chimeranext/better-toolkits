---
name: premiere-edit-video
description: >
  Edit video timelines in Adobe Premiere Pro as an external tool
  through a verified third-party MCP server over Adobe's CEP/UXP
  APIs [L2]: import media, assemble and trim sequences, add
  titles/captions and audio, and verify exports. Use when the
  user asks to edit a Premiere project (.prproj) or export from
  Premiere. Not for OSS-first timeline work (use
  filmcraft-edit-video [L1] first when no Premiere deliverable
  exists).
---

# Premiere Edit Video Skill

Read and follow [`references/premiere-edit-video/protocol.md`](../../references/premiere-edit-video/protocol.md) (protocol SSOT). Tier: [L2] proprietary tool, third-party MCP server (`hetpatel-11/Adobe_Premiere_Pro_MCP`, MIT) over CEP/UXP bridges in a live Premiere session. Tool discovery (`search_tools`) before first mutation. No smoke is claimed until an import-edit-export-verify cycle runs on the operator machine.
