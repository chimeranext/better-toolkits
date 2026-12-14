---
name: platform-inspect-android-packages
description: >
  Inspect Android packages (.apk/.aab outputs: resources/Smali, DEX, manifest, signing) and runtime behavior on authorized apps/devices. Use when: triaging or reversing your own APK (or a lab sample): what it contains, what permissions/components it declares, how code/data flow, and what survives obfuscation. Triggers on: `APK`, `descompilar APK`, `Apktool`, `JADX`, `MobSF`, `smali`, `manifest Android`. See references/platform-inspect-android-packages/protocol.md.
---

# platform-inspect-android-packages

Read and follow the protocol SSOT:

[`references/platform-inspect-android-packages/protocol.md`](../../references/platform-inspect-android-packages/protocol.md)

Scope/safety: Authorization gate: only software you own or hold written permission to analyze; dynamic execution only in an isolated, disposable sandbox with no production credentials. Obfuscation raises analysis cost; it is never a security boundary.
