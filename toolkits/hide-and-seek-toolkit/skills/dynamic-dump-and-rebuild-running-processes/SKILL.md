---
name: dynamic-dump-and-rebuild-running-processes
description: >
  Dump a running (possibly packed/obfuscated) process and rebuild its import table so the dumped image can be analyzed like a normal PE. Use when: code only exists in memory (packed payload unpacked at runtime, injected/modified modules) on an authorized Windows lab target. Triggers on: `dumpear proceso`, `PE-sieve`, `Scylla`, `reconstruir imports`, `IAT rebuild`, `unpack proceso`. See references/dynamic-dump-and-rebuild-running-processes/protocol.md.
---

# dynamic-dump-and-rebuild-running-processes

Read and follow the protocol SSOT:

[`references/dynamic-dump-and-rebuild-running-processes/protocol.md`](../../references/dynamic-dump-and-rebuild-running-processes/protocol.md)

Scope/safety: Authorization gate: only software you own or hold written permission to analyze; dynamic execution only in an isolated, disposable sandbox with no production credentials. Obfuscation raises analysis cost; it is never a security boundary.
