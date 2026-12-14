---
name: platform-recover-dart-flutter-snapshots
description: >
  Recover Dart/Flutter AOT snapshot metadata and object-pool anchors from Flutter binaries (recent Android arm64 libapp.so in the source index). Use when: analyzing an authorized Flutter release binary and enum/type metadata, object-pool strings, or Frida templates are needed to orient native analysis. Triggers on: `Flutter`, `Dart AOT`, `Blutter`, `libapp.so`, `r2flutter`, `reFlutter`, `stealth_enum`, `pp.txt`. See references/platform-recover-dart-flutter-snapshots/protocol.md.
---

# platform-recover-dart-flutter-snapshots

Read and follow the protocol SSOT:

[`references/platform-recover-dart-flutter-snapshots/protocol.md`](../../references/platform-recover-dart-flutter-snapshots/protocol.md)

Scope/safety: Authorization gate: only software you own or hold written permission to analyze; dynamic execution only in an isolated, disposable sandbox with no production credentials. Obfuscation raises analysis cost; it is never a security boundary.
