---
name: dynamic-trace-runtime-events
description: >
  Observe a running program without modifying it (syscalls, function calls, kernel/user probes, Windows activity). Use when: you need a runtime evidence trail (calls, syscalls, timing, file/registry/network effects) on an authorized target in a sandbox. Triggers on: `trazar syscalls`, `strace`, `bpftrace`, `uftrace`, `trace runtime`, `observar proceso`. See references/dynamic-trace-runtime-events/protocol.md.
---

# dynamic-trace-runtime-events

Read and follow the protocol SSOT:

[`references/dynamic-trace-runtime-events/protocol.md`](../../references/dynamic-trace-runtime-events/protocol.md)

Scope/safety: Authorization gate: only software you own or hold written permission to analyze; dynamic execution only in an isolated, disposable sandbox with no production credentials. Obfuscation raises analysis cost; it is never a security boundary.
