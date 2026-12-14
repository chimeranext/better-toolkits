---
name: debug-step-through-running-code
description: >
  Step through running code with a debugger (breakpoints, registers/memory, record-replay, crash dumps) on authorized targets. Use when: static reading is insufficient and execution must be observed/paused on your own software, lab/CTF targets, or a disposable sandbox sample. Triggers on: `debugger`, `depurar binario`, `GDB`, `WinDbg`, `x64dbg`, `breakpoint`, `paso a paso`. See references/debug-step-through-running-code/protocol.md.
---

# debug-step-through-running-code

Read and follow the protocol SSOT:

[`references/debug-step-through-running-code/protocol.md`](../../references/debug-step-through-running-code/protocol.md)

Scope/safety: Authorization gate: only software you own or hold written permission to analyze; dynamic execution only in an isolated, disposable sandbox with no production credentials. Obfuscation raises analysis cost; it is never a security boundary.
