---
name: static-recover-control-flow
description: >
  Recover readable control flow from native code hardened with import trampolines (H4), opaque branches / overlapping instructions (H3), and history-dependent branching functions/gadgets (H8). Use when: a decompiler CFG explodes or fails on flattened/opaque code, imports are hidden behind arithmetic trampolines, or one traced run does not generalize (branching-function diversification). Triggers on: `control flow ofuscado`, `opaque branch`, `trampolín import`, `IAT trampoline`, `Deflow`, `branching function`. See references/static-recover-control-flow/protocol.md.
---

# static-recover-control-flow

Read and follow the protocol SSOT:

[`references/static-recover-control-flow/protocol.md`](../../references/static-recover-control-flow/protocol.md)

Scope/safety: Authorization gate: only software you own or hold written permission to analyze; dynamic execution only in an isolated, disposable sandbox with no production credentials. Obfuscation raises analysis cost; it is never a security boundary.
