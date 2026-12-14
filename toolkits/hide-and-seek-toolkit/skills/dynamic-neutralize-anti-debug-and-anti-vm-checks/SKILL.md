---
name: dynamic-neutralize-anti-debug-and-anti-vm-checks
description: >
  Understand and, in an authorized lab, neutralize anti-debug / anti-VM / anti-hook checks that block your own analysis. Use when: a scoped lab sample detects the debugger/environment and refuses to run its real logic, and you own/have written permission for that target. Triggers on: `anti-debug`, `anti-VM`, `ScyllaHide`, `Al-Khaser`, `evadir debugger`, `anti-debugging`. See references/dynamic-neutralize-anti-debug-and-anti-vm-checks/protocol.md.
---

# dynamic-neutralize-anti-debug-and-anti-vm-checks

Read and follow the protocol SSOT:

[`references/dynamic-neutralize-anti-debug-and-anti-vm-checks/protocol.md`](../../references/dynamic-neutralize-anti-debug-and-anti-vm-checks/protocol.md)

Scope/safety: Authorization gate: only software you own or hold written permission to analyze; dynamic execution only in an isolated, disposable sandbox with no production credentials. Obfuscation raises analysis cost; it is never a security boundary.
