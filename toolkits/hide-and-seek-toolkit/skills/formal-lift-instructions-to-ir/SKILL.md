---
name: formal-lift-instructions-to-ir
description: >
  Lift instructions to an intermediate representation (IR/LLVM bitcode) and reason about semantics, instead of patching at the assembly level. Use when: analyses must compose across architectures, feed compilers/solvers, or compare instruction semantics across builds. Triggers on: `levantar a IR`, `instruction lifting`, `BAP`, `Remill`, `LLVM bitcode`, `semántica instrucciones`. See references/formal-lift-instructions-to-ir/protocol.md.
---

# formal-lift-instructions-to-ir

Read and follow the protocol SSOT:

[`references/formal-lift-instructions-to-ir/protocol.md`](../../references/formal-lift-instructions-to-ir/protocol.md)

Scope/safety: Authorization gate: only software you own or hold written permission to analyze; dynamic execution only in an isolated, disposable sandbox with no production credentials. Obfuscation raises analysis cost; it is never a security boundary.
