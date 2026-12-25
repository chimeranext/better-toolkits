# Skill `static-decompile-native-binaries` — protocol SSOT

## Purpose

Decompile/disassemble native binaries (PE/ELF/Mach-O and others in the source index) and expose that analysis to agents headlessly where possible.

## Authorization gate

Authorization gate: only software you own or hold written permission to analyze; dynamic execution only in an isolated, disposable sandbox with no production credentials. Obfuscation raises analysis cost; it is never a security boundary. Every workflow below assumes that gate (Personal monolith §0).

## When to use / when not

**Use when:** the identified artifact is native code you own/are authorized to analyze and readable functions, xrefs, or pseudocode are needed.

**When not:** Do not treat GUI-only decompiler output as reproducible evidence; prefer headless/CLI/MCP export and record tool/version. Do not decompile-then-guess names without citing address/offset evidence.

## Agent workflow

1. Authorize and scope; inventory hash; identify format first (identify-artifact-format-capabilities-and-mitigations).
2. Prefer headless/CLI/MCP surfaces: Ghidra headless, Fission CLI JSON + `verify`, radare2/Rizin CLI, Binary Ninja / IDA / Ghidra / radare2 MCP servers where licensed/available. Flag Cutter, REDasm, IDA/Binary Ninja GUI steps as GUI.
3. Run analysis, export functions/xrefs/strings/decompilation, and checkpoint large results to files (hashes, offsets, snippets) so progress survives context resets.
4. Reconstruct CFG around dispatcher/flattened blocks by evidence; rename-by-evidence only (original names may be stripped — see protect-… H1). Route flattened/opaque control flow to static-recover-control-flow.
5. For cross-version questions use static-diff-binary-versions instead of eyeballing two decompilations.
6. If decompilation fails or is partial (source-index limits per tool), record the failure mode instead of inventing semantics.
7. Record the artifact hash (SHA-256), tool name/version, exact command or MCP call, and output files before interpreting results.
8. Separate observed output from inference; mark guessed names, inferred types, and emulator-only behavior as inference.

## Tool table

Tool descriptions are the morluto/awesome-reverse-engineering one-liners (or the Personal-source note where marked); no capability beyond the cited description is claimed. Agent surface prefers CLI/headless/MCP; GUI-only steps are flagged.

| Tool | Description (source one-liner) | Agent surface |
| --- | --- | --- |
| Binary Ninja | Interactive disassembler and decompiler with intermediate representations and scripting APIs. Commercial, with a free edition. | GUI + scripting APIs (commercial, free edition) |
| Cutter | Graphical reverse-engineering interface built on Rizin. | GUI (built on Rizin) |
| Decompiler Explorer | Web service that runs an uploaded binary through several decompilers and shows their output side by side. | web service |
| Fission | Command-line decompiler for ELF, PE, and Mach-O with a versioned JSON output contract for agents and scripts, and a `verify` command that checks a decompiled function against its machine code in an emulator; lifts with Sleigh specifications without running Ghidra, is tested on x86, x86-64, and ARM32, and treats other architectures as best-effort. | CLI (versioned JSON output) |
| Ghidra | Disassembly, decompilation, scripting, and headless analysis for native binaries. | GUI + headless |
| IDA | Interactive disassembler and decompiler with processor modules and a plugin ecosystem. Commercial, with a free edition. | GUI (commercial, free edition) + plugin ecosystem |
| radare2 | Command-line toolkit for disassembly, binary inspection, debugging, and scripting. | CLI |
| REDasm | Native disassembler and analysis GUI with legacy-format support; Windows and Linux are the primary tested hosts, while other platform builds have lower support tiers. | GUI |
| RESX | Windows-focused Rust toolkit for PE call graphs, selected hashed or dynamically resolved APIs, and bounded driver IOCTL analysis; SDK headers supply WinAPI argument names, and inferred behavior requires manual validation. | toolkit — verify CLI/library surface upstream |
| RetDec | Retargetable LLVM-based decompiler for ELF, PE, Mach-O, and other formats; in limited maintenance mode, with little new development. | CLI/tool (limited maintenance) |
| rev.ng | LLVM- and QEMU-based binary-analysis framework and decompiler for inspecting and transforming native code; source builds need its documented toolchain. | framework/tool (source builds) |
| Rizin | Reverse-engineering framework with command-line analysis and reusable libraries. | CLI + reusable libraries |
| Rubber Room | Browser PE workbench with x86-64 disassembly, partial Win32 API emulation and experimental C-like pseudocode that may omit program logic; alpha. | web application (browser, alpha) |
| Windissect | Windows/Linux x64 PE/PDB analyzer and C/C++/Rust interface generator with evidence tied to a specific binary build, candidate output and build diffs; typed recovery needs a matching PDB, and runtime probing is Windows-only. | tool — verify CLI/library surface upstream |
| Binary Ninja MCP Server (access ref) | Exposes functions, symbols, strings, disassembly, IL, and decompiled code to MCP clients; headless variant requires Commercial/Ultimate license. | MCP server |
| Ghidra MCP Server (access ref) | Connects AI clients to Ghidra analysis through MCP. | MCP server |
| GhidraMCP (access ref) | Ghidra plugin and MCP server for decompiling, listing, and renaming functions/data; original from which Ghidra MCP Server derived. | MCP server / plugin |
| Hex-Rays IDA MCP (access ref) | Official IDA MCP server; requires IDA 9.4+ with idalib, Python 3.11+, uv; IDA licensing separate. | MCP server |
| IDA Pro MCP (access ref) | Exposes IDA analysis and scripting to MCP clients; requires compatible IDA installation. | MCP server |
| radare2 MCP (access ref) | MCP interface to radare2 for agent-driven analysis. | MCP interface |
| Gepetto (access ref) | IDA plugin asking language models to explain decompiled functions and rename variables; requires IDA 7.6+ and model provider access. | GUI plugin (IDA) |

## Evidence to record

- Artifact path, size, SHA-256 (`sha256sum <artifact>`), file/tool versions, and exact commands or MCP calls.
- Decompiler + version, headless command or MCP call, exported function list/xrefs, per-function address/offset evidence, and any decompiler exceptions.
- Inferred vs observed separation: guessed names, inferred types, and emulator/model-only behavior are labeled inference, never fact.

## Limits

Tool coverage varies (RetDec limited maintenance; rev.ng source-build toolchain; Rubber Room alpha may omit logic; Windissect typed recovery needs matching PDB, runtime probing Windows-only; RESX inferred behavior needs manual validation). Commercial tools (Binary Ninja, IDA) need licenses; MCP headless variants may need Commercial/Ultimate (Binary Ninja). No total-recovery guarantee applies across this toolkit: coverage is tool- and version-dependent (Personal §5).

## Cross-references

[`static-diff-binary-versions`](../static-diff-binary-versions/protocol.md); [`static-recover-control-flow`](../static-recover-control-flow/protocol.md); [`identify-artifact-format-capabilities-and-mitigations`](../identify-artifact-format-capabilities-and-mitigations/protocol.md)

## Migrated from SKILL.md (SSS remediation)

Read and follow the protocol SSOT:

[`references/static-decompile-native-binaries/protocol.md`](../../references/static-decompile-native-binaries/protocol.md)

Scope/safety: Authorization gate: only software you own or hold written permission to analyze; dynamic execution only in an isolated, disposable sandbox with no production credentials. Obfuscation raises analysis cost; it is never a security boundary.
