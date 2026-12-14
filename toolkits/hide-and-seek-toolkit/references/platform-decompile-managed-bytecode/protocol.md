# Skill `platform-decompile-managed-bytecode` — protocol SSOT

## Purpose

Decompile managed bytecode (.NET assemblies, Java/Kotlin/JVM jars/classes) to readable source on artifacts you own/are authorized to analyze.

## Authorization gate

Authorization gate: only software you own or hold written permission to analyze; dynamic execution only in an isolated, disposable sandbox with no production credentials. Obfuscation raises analysis cost; it is never a security boundary. Every workflow below assumes that gate (Personal monolith §0).

## When to use / when not

**Use when:** the artifact is IL/JVM bytecode (or a .NET/Java component inside an APK/native wrapper) and source-level reading is the fastest orientation pass.

**When not:** de4dot is archived since 2020 — do not plan around it (source index + Personal §2.2). Decompiled output is reconstruction, not original source; sealed-class and naming limits apply.

## Agent workflow

1. Authorize and scope; inventory artifact hash and runtime/target versions (Java/.NET) because decompiler completeness depends on them.
2. Java/JVM: CFR (Java runtime required; 0.152 Dec 2021 omits sealed/permits unless `--sealed true`) or Vineflower (Java 17+; modern features/readable output); Recaf for bytecode analysis/editing; jdx (access ref in platform-inspect-android-packages) for jar inspection/agent access.
3. Android-adjacent JVM code routes through JADX (platform-inspect-android-packages).
4. .NET: ILSpy (GUI + CLI) or dnSpyEx (debugger/editor) to browse/decompile; AsmResolver (library) to read/modify/rebuild assemblies programmatically; JEB (commercial Android/.NET-capable platform, MCP varies by version/edition) where its native analysis is needed.
5. Obfuscated assemblies (common-obfuscator output): de4dot may be mentioned only as archived history — current-host compatibility cannot be assumed. Use dynamic-dump-and-rebuild-running-processes / instrumentation for runtime-decrypted code instead.
6. Rename-by-evidence: original identifiers are stripped under renaming (Presentation H1); assign names from behavior with address/metadata evidence.
7. Record the artifact hash (SHA-256), tool name/version, exact command or MCP call, and output files before interpreting results.
8. Separate observed output from inference; mark guessed names, inferred types, and emulator-only behavior as inference.

## Tool table

Tool descriptions are the morluto/awesome-reverse-engineering one-liners (or the Personal-source note where marked); no capability beyond the cited description is claimed. Agent surface prefers CLI/headless/MCP; GUI-only steps are flagged.

| Tool | Description (source one-liner) | Agent surface |
| --- | --- | --- |
| CFR | Java class and JAR decompiler for inspecting managed code; requires a Java runtime, and the latest release (0.152, December 2021) omits `sealed`/`permits` from Java 17 class files unless run with `--sealed true`. | CLI/library (Java decompiler; Java runtime required) |
| Vineflower | Java decompiler focused on modern language features and readable output; requires Java 17 or newer to run current releases. | CLI (Java decompiler; Java 17+) |
| Recaf | Java bytecode analysis and editing environment. | GUI application (Java bytecode environment) |
| dnSpyEx | .NET debugger and assembly editor maintained as a continuation of dnSpy. | GUI (.NET debugger/editor) |
| ILSpy | .NET assembly browser and decompiler with GUI and command-line interfaces. | GUI + CLI |
| AsmResolver | Library for reading, modifying, and rebuilding native and managed PE files, including .NET metadata and application bundles. | library (.NET) |
| JEB | Android decompiler and analysis platform with edition-dependent native analysis and official MCP capabilities that vary by version; commercial. | GUI platform (commercial; MCP varies by version) |
| de4dot | .NET deobfuscator and unpacker for assemblies protected by common obfuscators; archived in 2020 and no longer updated. | CLI/tool (archived 2020, no longer updated) |

## Evidence to record

- Artifact path, size, SHA-256 (`sha256sum <artifact>`), file/tool versions, and exact commands or MCP calls.
- Decompiler + version + runtime, command/headless export, assembly/jar hash, decompiled tree on a copy, and per-name evidence.
- Inferred vs observed separation: guessed names, inferred types, and emulator/model-only behavior are labeled inference, never fact.

## Limits

cfr sealed/permits caveat, Vineflower Java 17+ floor, JEB edition/MCP variance, de4dot archived 2020. Managed decompilation of heavily obfuscated code can throw/fail (Personal S5) — record failures honestly. No total-recovery guarantee applies across this toolkit: coverage is tool- and version-dependent (Personal §5).

## Cross-references

[`platform-inspect-android-packages`](../platform-inspect-android-packages/protocol.md); [`static-decompile-native-binaries`](../static-decompile-native-binaries/protocol.md)

## Migrated from SKILL.md (SSS remediation)

Read and follow the protocol SSOT:

[`references/platform-decompile-managed-bytecode/protocol.md`](../../references/platform-decompile-managed-bytecode/protocol.md)

Scope/safety: Authorization gate: only software you own or hold written permission to analyze; dynamic execution only in an isolated, disposable sandbox with no production credentials. Obfuscation raises analysis cost; it is never a security boundary.
