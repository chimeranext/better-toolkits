---
name: domain-flash-and-dump-chip-memory
description: >
  Read/write/verify flash chip memory and inspect Espressif firmware images (hardware-in-the-loop, authorized devices only). Use when: a dump must come from (or a verified image must go to) real chip memory, or an Espressif header needs offline inspection. Triggers on: `flashrom`, `esptool`, `dumpear chip`, `leer flash`, `firmware Espressif`, `image-info`. See references/domain-flash-and-dump-chip-memory/protocol.md.
---

# domain-flash-and-dump-chip-memory

Read and follow the protocol SSOT:

[`references/domain-flash-and-dump-chip-memory/protocol.md`](../../references/domain-flash-and-dump-chip-memory/protocol.md)

Scope/safety: Authorization gate: only software you own or hold written permission to analyze; dynamic execution only in an isolated, disposable sandbox with no production credentials. Obfuscation raises analysis cost; it is never a security boundary.
