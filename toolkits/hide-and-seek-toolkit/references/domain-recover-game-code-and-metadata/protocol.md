# Skill `domain-recover-game-code-and-metadata` — protocol SSOT

## Purpose

Recover game code and metadata (Unity IL2CPP types/methods, Godot GDScript) into .NET assemblies/source-like form for authorized modding/analysis.

## Authorization gate

Authorization gate: only software you own or hold written permission to analyze; dynamic execution only in an isolated, disposable sandbox with no production credentials. Obfuscation raises analysis cost; it is never a security boundary. Every workflow below assumes that gate (Personal monolith §0).

## When to use / when not

**Use when:** the question is code/metadata (types, methods, GDScript logic) rather than art/data assets, on IL2CPP/Godot builds you own/are authorized to analyze.

**When not:** Cpp2IL is work-in-progress per its author; Il2CppDumper is stale (no commits since July 2024); Il2CppStudio is experimental with placeholder/sanitized output needs. Recovered code is reconstruction — validate.

## Agent workflow

1. Authorize and scope; inventory build hash and engine/IL2CPP metadata pairing (native + metadata must match).
2. IL2CPP path: Cpp2IL (recover types/methods/IL into .NET assemblies; author-described WIP) or Il2CppDumper (restore metadata for IDA/Ghidra use; unmaintained since July 2024 — Cpp2IL noted as maintained alternative); Il2CppStudio (experimental metadata browser + native-to-C# reconstruction; needs matching metadata/native images; source builds require .NET 11 SDK; unsupported code may become placeholders). Cross-check at least two paths on one type before trusting a reconstruction.
3. Godot path: GDRE Tools GDScript decompilation part (shared tool — extraction part lives in domain-extract-game-assets-and-resources).
4. Import recovered metadata into static-decompile-native-binaries/IDA/Ghidra as rename-by-evidence candidates; cite metadata offsets per name.
5. ReversePort (cross-ref): REA CLI/MCP engine detection + IL2CPP metadata workflows; separate native decompiler required for native code (see domain-extract-game-assets-and-resources).
6. Record the artifact hash (SHA-256), tool name/version, exact command or MCP call, and output files before interpreting results.
7. Separate observed output from inference; mark guessed names, inferred types, and emulator-only behavior as inference.

## Tool table

Tool descriptions are the morluto/awesome-reverse-engineering one-liners (or the Personal-source note where marked); no capability beyond the cited description is claimed. Agent surface prefers CLI/headless/MCP; GUI-only steps are flagged.

| Tool | Description (source one-liner) | Agent surface |
| --- | --- | --- |
| Cpp2IL | Recovers types, methods, and IL from Unity IL2CPP builds into .NET assemblies and other outputs; described by its author as work in progress. | tool (work in progress per author) |
| Il2CppDumper | Restores Unity IL2CPP type and method metadata for use in IDA, Ghidra, and other tools; no commits since July 2024, with Cpp2IL as a maintained alternative. | tool (no commits since July 2024) |
| Il2CppStudio | Experimental Unity IL2CPP metadata browser and native-to-C# reconstruction tool; analysis needs matching metadata/native images, source builds require the .NET 11 SDK, and unsupported code can become placeholders or sanitized output that needs manual validation. | tool (experimental; .NET 11 SDK for source builds) |
| GDRE Tools | Recovers Godot projects from exported games, including PCK extraction, GDScript decompilation, and resource conversion. | tool (PCK extraction + GDScript decompilation) |

## Evidence to record

- Artifact path, size, SHA-256 (`sha256sum <artifact>`), file/tool versions, and exact commands or MCP calls.
- Recovery tool+version, metadata/native pairing evidence, recovered assembly/metadata hashes, per-type/method offset evidence, placeholder/sanitized-region flags.
- Inferred vs observed separation: guessed names, inferred types, and emulator/model-only behavior are labeled inference, never fact.

## Limits

WIP/stale/experimental maturity is stated per tool above; mismatched metadata/native pairs produce confident nonsense — pairing evidence is mandatory. No total-recovery guarantee applies across this toolkit: coverage is tool- and version-dependent (Personal §5).

## Cross-references

[`domain-extract-game-assets-and-resources`](../domain-extract-game-assets-and-resources/protocol.md); [`static-decompile-native-binaries`](../static-decompile-native-binaries/protocol.md); [`platform-decompile-managed-bytecode`](../platform-decompile-managed-bytecode/protocol.md)

## Migrated from SKILL.md (SSS remediation)

Read and follow the protocol SSOT:

[`references/domain-recover-game-code-and-metadata/protocol.md`](../../references/domain-recover-game-code-and-metadata/protocol.md)

Scope/safety: Authorization gate: only software you own or hold written permission to analyze; dynamic execution only in an isolated, disposable sandbox with no production credentials. Obfuscation raises analysis cost; it is never a security boundary.
