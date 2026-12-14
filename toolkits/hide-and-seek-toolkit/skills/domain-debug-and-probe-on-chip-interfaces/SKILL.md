---
name: domain-debug-and-probe-on-chip-interfaces
description: >
  Debug and probe on-chip hardware interfaces (SWD/JTAG and programmable digital buses) on authorized boards. Use when: firmware must be halted/stepped on real silicon or digital buses must be probed/interacted with interactively. Triggers on: `OpenOCD`, `JTAG`, `SWD`, `Glasgow`, `debug on-chip`, `sonda hardware`. See references/domain-debug-and-probe-on-chip-interfaces/protocol.md.
---

# domain-debug-and-probe-on-chip-interfaces

Read and follow the protocol SSOT:

[`references/domain-debug-and-probe-on-chip-interfaces/protocol.md`](../../references/domain-debug-and-probe-on-chip-interfaces/protocol.md)

Scope/safety: Authorization gate: only software you own or hold written permission to analyze; dynamic execution only in an isolated, disposable sandbox with no production credentials. Obfuscation raises analysis cost; it is never a security boundary.
