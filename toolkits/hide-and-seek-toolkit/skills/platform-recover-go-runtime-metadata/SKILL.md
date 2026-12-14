---
name: platform-recover-go-runtime-metadata
description: >
  Recover Go runtime metadata (function names, types, packages, build info) from Go binaries, including stripped ones. Use when: a Go binary (stripped or not) must be oriented before native decompilation, and symbol/type recovery changes the plan. Triggers on: `Go binary`, `GoReSym`, `Redress`, `binario Go stripped`, `metadatos Go`. See references/platform-recover-go-runtime-metadata/protocol.md.
---

# platform-recover-go-runtime-metadata

Read and follow the protocol SSOT:

[`references/platform-recover-go-runtime-metadata/protocol.md`](../../references/platform-recover-go-runtime-metadata/protocol.md)

Scope/safety: Authorization gate: only software you own or hold written permission to analyze; dynamic execution only in an isolated, disposable sandbox with no production credentials. Obfuscation raises analysis cost; it is never a security boundary.
