---
name: domain-recover-game-code-and-metadata
description: >
  Recover game code and metadata (Unity IL2CPP types/methods, Godot GDScript) into .NET assemblies/source-like form for authorized modding/analysis. Use when: the question is code/metadata (types, methods, GDScript logic) rather than art/data assets, on IL2CPP/Godot builds you own/are authorized to analyze. Triggers on: `Il2CppDumper`, `Cpp2IL`, `Il2CppStudio`, `GDScript`, `Godot decompile`, `Unity IL2CPP`. See references/domain-recover-game-code-and-metadata/protocol.md.
---

# domain-recover-game-code-and-metadata

Read and follow the protocol SSOT:

[`references/domain-recover-game-code-and-metadata/protocol.md`](../../references/domain-recover-game-code-and-metadata/protocol.md)

Scope/safety: Authorization gate: only software you own or hold written permission to analyze; dynamic execution only in an isolated, disposable sandbox with no production credentials. Obfuscation raises analysis cost; it is never a security boundary.
