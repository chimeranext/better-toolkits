---
name: emulate-code-off-host
description: >
  Emulate code off-host (CPU/OS models, whole-system record/replay) when the real platform is unavailable, unsafe, or too slow to step through. Use when: authorized code must run without its native OS/architecture, or a function/CPU slice must be executed in isolation. Triggers on: `emular código`, `Qiling`, `Unicorn`, `PANDA`, `S2E`, `emulación fuera host`. See references/emulate-code-off-host/protocol.md.
---

# emulate-code-off-host

Read and follow the protocol SSOT:

[`references/emulate-code-off-host/protocol.md`](../../references/emulate-code-off-host/protocol.md)

Scope/safety: Authorization gate: only software you own or hold written permission to analyze; dynamic execution only in an isolated, disposable sandbox with no production credentials. Obfuscation raises analysis cost; it is never a security boundary.
