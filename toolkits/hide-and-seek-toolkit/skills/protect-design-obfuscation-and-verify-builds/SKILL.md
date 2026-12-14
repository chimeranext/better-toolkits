---
name: protect-design-obfuscation-and-verify-builds
description: >
  Design obfuscation/protection layers for your own builds and verify what an authorized seek pass can still recover (the hide side). Use when: hardening your own release (Android/managed/native/JS), choosing transforms, or red-teaming your protected build before adversaries do. Triggers on: `proteger mi build`, `ofuscar release`, `anti-tamper`, `Dotfuscator`, `DexGuard`, `qué tan seguro es mi APK`, `endurecer`. See references/protect-design-obfuscation-and-verify-builds/protocol.md.
---

# protect-design-obfuscation-and-verify-builds

Read and follow the protocol SSOT:

[`references/protect-design-obfuscation-and-verify-builds/protocol.md`](../../references/protect-design-obfuscation-and-verify-builds/protocol.md)

Scope/safety: Authorization gate: only software you own or hold written permission to analyze; dynamic execution only in an isolated, disposable sandbox with no production credentials. Obfuscation raises analysis cost; it is never a security boundary.
