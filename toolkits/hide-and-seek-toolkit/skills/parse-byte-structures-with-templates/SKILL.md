---
name: parse-byte-structures-with-templates
description: >
  Parse byte structures with templates/schemas (offsets, fields, nested formats) instead of eyeballing hex. Use when: a file/firmware/protocol blob has an unknown or documented layout, when you need a reusable parser/schema, or when validating field boundaries before decompilation. Triggers on: `patrón binario`, `plantilla hex`, `parsear estructura`, `formato binario`, `ImHex`, `Kaitai`. See references/parse-byte-structures-with-templates/protocol.md.
---

# parse-byte-structures-with-templates

Read and follow the protocol SSOT:

[`references/parse-byte-structures-with-templates/protocol.md`](../../references/parse-byte-structures-with-templates/protocol.md)

Scope/safety: Authorization gate: only software you own or hold written permission to analyze; dynamic execution only in an isolated, disposable sandbox with no production credentials. Obfuscation raises analysis cost; it is never a security boundary.
