---
name: photocraft-edit-photo
description: >
  Edit photos and layered PSD files with PhotoCraft via its CLI/MCP
  (adjustment layers, masks, filters, type, batch grading, export).
  Use when the user asks to retouch a photo, apply a graded look,
  edit a PSD, or batch-process images. Triggers on: `photocraft`,
  `editar foto`, `retocar imagen`, `batch de imagenes`, `PSD`.
---

# photocraft-edit-photo

Read and follow [`references/photocraft-edit-photo/protocol.md`](../../references/photocraft-edit-photo/protocol.md) (protocol SSOT). Scope: operator use through the documented `photocraft-cli run|batch|mcp` surface on copies (originals stay untouched without explicit confirmation); no upstream code is vendored and no smoke is claimed until the exported pixels are inspected.
