# Skill `formal-lift-instructions-to-ir` — protocol SSOT

## Purpose

Lift instructions to an intermediate representation (IR/LLVM bitcode) and reason about semantics, instead of patching at the assembly level.

## Authorization gate

Authorization gate: only software you own or hold written permission to analyze; dynamic execution only in an isolated, disposable sandbox with no production credentials. Obfuscation raises analysis cost; it is never a security boundary. Every workflow below assumes that gate (Personal monolith §0).

## When to use / when not

**Use when:** analyses must compose across architectures, feed compilers/solvers, or compare instruction semantics across builds.

**When not:** Capstone/Zydis/Keystone are disassembly/assembly support libraries, not lifters — do not present their output as lifted semantics. BAP/Remill/Rewynth have toolchain/coverage limits (see Limits).

## Agent workflow

1. Authorize and scope; inventory artifact hash/architecture and the semantic question.
2. Choose a lifter: BAP (lifting + analyses; OCaml/opam + compatible LLVM), Remill (machine instructions → LLVM bitcode; compatible LLVM/build deps, Windows experimental), Rewynth (experimental ARM64 function recovery; Python 3.11+ Linux/macOS, supported instruction model only).
3. Use Capstone (multi-arch disassembly library), Zydis (x86/x86-64 decode/encode library), and Keystone (assembler library; GPL-2.0/commercial, PyPI wheels x86/x86-64 hosts only for 0.9.2) as support references inside experiments — e.g. to feed/generate instructions — and label them as such.
4. Validate lifted output against concrete execution (debug/emulate) on sample inputs before drawing semantic conclusions.
5. Record the artifact hash (SHA-256), tool name/version, exact command or MCP call, and output files before interpreting results.
6. Separate observed output from inference; mark guessed names, inferred types, and emulator-only behavior as inference.

## Tool table

Tool descriptions are the morluto/awesome-reverse-engineering one-liners (or the Personal-source note where marked); no capability beyond the cited description is claimed. Agent surface prefers CLI/headless/MCP; GUI-only steps are flagged.

| Tool | Description (source one-liner) | Agent surface |
| --- | --- | --- |
| BAP | Binary-analysis platform for lifting native code into an intermediate language and running analyses; source installation uses OCaml/opam and a compatible LLVM toolchain. | platform/tool (OCaml/opam, LLVM toolchain) |
| Remill | Library for lifting supported machine instructions into LLVM bitcode; requires compatible LLVM and build dependencies, with Windows support documented as experimental. | library (LLVM bitcode lifting) |
| Rewynth | Experimental ARM64 function recovery for finding return or declared-state mismatches after an edit; requires Python 3.11+ on Linux or macOS and covers only its supported instruction model. | tool (experimental, ARM64 function recovery) |
| Capstone | Multi-architecture disassembly library for building analysis tools. | library (disassembly) |
| Zydis | x86/x86-64 instruction decoding and encoding library for building analysis tools; source builds use CMake or the documented Visual Studio project. | library (x86/x86-64 decode/encode) |
| Keystone | Multi-architecture assembler library, the counterpart to Capstone, for turning assembly text into machine code when patching binaries or building test inputs; GPL-2.0 with a separate commercial license, and the latest PyPI release (0.9.2, 2020) ships wheels only for x86 and x86-64 hosts. | library (assembler) |

## Evidence to record

- Artifact path, size, SHA-256 (`sha256sum <artifact>`), file/tool versions, and exact commands or MCP calls.
- Lifter + support-lib versions, IR/bitcode artifacts, arch/instruction coverage used, and validation runs tying IR semantics to concrete behavior.
- Inferred vs observed separation: guessed names, inferred types, and emulator/model-only behavior are labeled inference, never fact.

## Limits

Source-install constraints are part of the evidence (BAP OCaml/opam/LLVM; Remill LLVM compatibility; Rewynth ARM64-only supported model; Keystone wheel/license limits). No total-recovery guarantee applies across this toolkit: coverage is tool- and version-dependent (Personal §5).

## Cross-references

[`formal-execute-symbolically-and-solve`](../formal-execute-symbolically-and-solve/protocol.md); [`static-decompile-native-binaries`](../static-decompile-native-binaries/protocol.md)

## Migrated from SKILL.md (SSS remediation)

Read and follow the protocol SSOT:

[`references/formal-lift-instructions-to-ir/protocol.md`](../../references/formal-lift-instructions-to-ir/protocol.md)

Scope/safety: Authorization gate: only software you own or hold written permission to analyze; dynamic execution only in an isolated, disposable sandbox with no production credentials. Obfuscation raises analysis cost; it is never a security boundary.
