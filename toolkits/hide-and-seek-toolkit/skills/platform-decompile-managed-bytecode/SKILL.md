---
name: platform-decompile-managed-bytecode
description: >
  Decompile managed bytecode (.NET assemblies, Java/Kotlin/JVM jars/classes) to readable source on artifacts you own/are authorized to analyze. Use when: the artifact is IL/JVM bytecode (or a .NET/Java component inside an APK/native wrapper) and source-level reading is the fastest orientation pass. Triggers on: `descompilar .NET`, `ILSpy`, `dnSpy`, `CFR`, `Vineflower`, `bytecode Java`, `de4dot`. See references/platform-decompile-managed-bytecode/protocol.md.
---

# platform-decompile-managed-bytecode

Read and follow the protocol SSOT:

[`references/platform-decompile-managed-bytecode/protocol.md`](../../references/platform-decompile-managed-bytecode/protocol.md)

Scope/safety: Authorization gate: only software you own or hold written permission to analyze; dynamic execution only in an isolated, disposable sandbox with no production credentials. Obfuscation raises analysis cost; it is never a security boundary.
