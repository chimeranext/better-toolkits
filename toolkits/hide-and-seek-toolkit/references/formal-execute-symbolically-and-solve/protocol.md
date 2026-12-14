# Skill `formal-execute-symbolically-and-solve` — protocol SSOT

## Purpose

Execute code symbolically and solve constraints (path exploration, test-input generation, SMT solving) to answer reachability/input questions.

## Authorization gate

Authorization gate: only software you own or hold written permission to analyze; dynamic execution only in an isolated, disposable sandbox with no production credentials. Obfuscation raises analysis cost; it is never a security boundary. Every workflow below assumes that gate (Personal monolith §0).

## When to use / when not

**Use when:** a check/branch condition must be solved rather than stepped through, or test inputs/assertion violations are needed for authorized code.

**When not:** A solver/unknown result is not a proof: Z3 can return unknown (source index), and an incomplete KLEE run does not prove correctness. State search bounds honestly.

## Agent workflow

1. Authorize and scope; inventory artifact hash/build and the exact question (which branch, which input bytes, which assertion).
2. Model inputs explicitly (files, network fields, argv) and bounds (loops/steps/time); prefer headless library runs (angr/Miasm/Triton/Z3 Python APIs) and record solver versions.
3. Choose engine by artifact: angr (Python symbolic execution), Triton (DBI + symbolic/taint, C++/Python), Miasm (IR + emulation + symbolic), BINSEC (symbolic + abstract interpretation + SMT; OCaml builds), KLEE (LLVM bitcode test generation). Z3 solves the emitted constraints — mind API semantics (e.g. `>>` is arithmetic shift; unsigned is LShR, per source index).
4. Replay any solved input concretely (debug/emulate skill) before claiming it works; an emulator/symbolic-only path is inference until concretely verified.
5. For whole-system/OS-boundary questions use S2E/PANDA via emulate-code-off-host instead of stretching a user-mode engine.
6. Record the artifact hash (SHA-256), tool name/version, exact command or MCP call, and output files before interpreting results.
7. Separate observed output from inference; mark guessed names, inferred types, and emulator-only behavior as inference.

## Tool table

Tool descriptions are the morluto/awesome-reverse-engineering one-liners (or the Personal-source note where marked); no capability beyond the cited description is claimed. Agent surface prefers CLI/headless/MCP; GUI-only steps are flagged.

| Tool | Description (source one-liner) | Agent surface |
| --- | --- | --- |
| angr | Python framework for symbolic execution and program analysis; angr-management is its official GUI front end, not a separate analysis engine. | library (Python framework) |
| BINSEC | Binary-analysis platform combining symbolic execution, abstract interpretation, and SMT solving; source builds require OCaml and compatible solver/backend dependencies. | platform/tool (OCaml source builds) |
| KLEE | LLVM-bitcode symbolic-execution engine for generating test inputs and finding assertion violations; requires a compatible compiler/runtime setup and does not imply proof from an incomplete run. | engine/tool (LLVM bitcode) |
| Miasm | Python reverse-engineering framework with an intermediate representation, emulation, symbolic execution, and assemblers and disassemblers for several architectures. | library/framework (Python) |
| Triton | Dynamic binary analysis library with symbolic execution, taint analysis, and AST representations of instruction semantics, usable from C++ or Python. | library (C++/Python) |
| Z3 | SMT solver with command-line and language APIs for expressing and solving analysis constraints, such as recovering inputs that pass a decompiled check; in the Python API `>>` on bit-vectors is an arithmetic shift (C's unsigned `>>` is `LShR`), and a solver can return unknown. | library + CLI (SMT solver) |

## Evidence to record

- Artifact path, size, SHA-256 (`sha256sum <artifact>`), file/tool versions, and exact commands or MCP calls.
- Engine + solver versions, input model and bounds, explored-state/query log, solved inputs/constraints, and concrete replay result per claim.
- Inferred vs observed separation: guessed names, inferred types, and emulator/model-only behavior are labeled inference, never fact.

## Limits

State explosion and unknowns are normal limits; source-build/toolchain constraints apply (BINSEC OCaml/solvers; KLEE compatible compiler/runtime; S2E needs prepared guest images on a supported Linux host). No total-recovery guarantee applies across this toolkit: coverage is tool- and version-dependent (Personal §5).

## Cross-references

[`emulate-code-off-host`](../emulate-code-off-host/protocol.md); [`formal-lift-instructions-to-ir`](../formal-lift-instructions-to-ir/protocol.md); [`static-decompile-native-binaries`](../static-decompile-native-binaries/protocol.md)

## Migrated from SKILL.md (SSS remediation)

Read and follow the protocol SSOT:

[`references/formal-execute-symbolically-and-solve/protocol.md`](../../references/formal-execute-symbolically-and-solve/protocol.md)

Scope/safety: Authorization gate: only software you own or hold written permission to analyze; dynamic execution only in an isolated, disposable sandbox with no production credentials. Obfuscation raises analysis cost; it is never a security boundary.
