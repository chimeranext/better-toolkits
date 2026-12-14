---
name: dynamic-instrument-running-code
description: >
  Modify/inject into a running program through dynamic binary instrumentation (trace calls, inspect data, hook/change behavior) on authorized targets. Use when: observation alone cannot reveal decrypted strings, resolved targets, or returned values, and the scoped lab target may be instrumented. Triggers on: `instrumentar proceso`, `Frida`, `hook`, `DBI`, `Intel Pin`, `DynamoRIO`. See references/dynamic-instrument-running-code/protocol.md.
---

# dynamic-instrument-running-code

Read and follow the protocol SSOT:

[`references/dynamic-instrument-running-code/protocol.md`](../../references/dynamic-instrument-running-code/protocol.md)

Scope/safety: Authorization gate: only software you own or hold written permission to analyze; dynamic execution only in an isolated, disposable sandbox with no production credentials. Obfuscation raises analysis cost; it is never a security boundary.
