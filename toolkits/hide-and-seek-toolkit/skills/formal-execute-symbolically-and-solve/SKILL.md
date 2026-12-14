---
name: formal-execute-symbolically-and-solve
description: >
  Execute code symbolically and solve constraints (path exploration, test-input generation, SMT solving) to answer reachability/input questions. Use when: a check/branch condition must be solved rather than stepped through, or test inputs/assertion violations are needed for authorized code. Triggers on: `ejecución simbólica`, `angr`, `KLEE`, `Z3 solver`, `Triton`, `resolver constraint`. See references/formal-execute-symbolically-and-solve/protocol.md.
---

# formal-execute-symbolically-and-solve

Read and follow the protocol SSOT:

[`references/formal-execute-symbolically-and-solve/protocol.md`](../../references/formal-execute-symbolically-and-solve/protocol.md)

Scope/safety: Authorization gate: only software you own or hold written permission to analyze; dynamic execution only in an isolated, disposable sandbox with no production credentials. Obfuscation raises analysis cost; it is never a security boundary.
