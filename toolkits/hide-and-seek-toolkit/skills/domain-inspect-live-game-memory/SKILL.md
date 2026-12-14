---
name: domain-inspect-live-game-memory
description: >
  Inspect live game-process memory (values, structures) for authorized modding/debugging of your own game/process. Use when: runtime values/structures in a running game you own (or your lab build) must be found and mapped. Triggers on: `Cheat Engine`, `ReClass`, `memoria juego`, `inspeccionar memoria`, `estructuras runtime`. See references/domain-inspect-live-game-memory/protocol.md.
---

# domain-inspect-live-game-memory

Read and follow the protocol SSOT:

[`references/domain-inspect-live-game-memory/protocol.md`](../../references/domain-inspect-live-game-memory/protocol.md)

Scope/safety: Authorization gate: only software you own or hold written permission to analyze; dynamic execution only in an isolated, disposable sandbox with no production credentials. Obfuscation raises analysis cost; it is never a security boundary.
