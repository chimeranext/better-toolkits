---
name: static-decompile-native-binaries
description: >
  Decompile/disassemble native binaries (PE/ELF/Mach-O and others in the source index) and expose that analysis to agents headlessly where possible. Use when: the identified artifact is native code you own/are authorized to analyze and readable functions, xrefs, or pseudocode are needed. Triggers on: `descompilar binario`, `Ghidra headless`, `IDA`, `Binary Ninja`, `radare2`, `desensamblar`. See references/static-decompile-native-binaries/protocol.md.
---

# static-decompile-native-binaries

Read and follow the protocol SSOT:

[`references/static-decompile-native-binaries/protocol.md`](../../references/static-decompile-native-binaries/protocol.md)

Scope/safety: Authorization gate: only software you own or hold written permission to analyze; dynamic execution only in an isolated, disposable sandbox with no production credentials. Obfuscation raises analysis cost; it is never a security boundary.
