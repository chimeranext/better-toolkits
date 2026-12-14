---
name: static-unpack-web-code
description: >
  Unpack/deobfuscate web code (JS bundles and WebAssembly modules) into inspectable form. Use when: a JS bundle is minified/bundler-wrapped/obfuscated or a .wasm module needs inspection and you are authorized to analyze it. Triggers on: `desofuscar javascript`, `webcrack`, `wasm`, `desempaquetar bundle`, `WABT`. See references/static-unpack-web-code/protocol.md.
---

# static-unpack-web-code

Read and follow the protocol SSOT:

[`references/static-unpack-web-code/protocol.md`](../../references/static-unpack-web-code/protocol.md)

Scope/safety: Authorization gate: only software you own or hold written permission to analyze; dynamic execution only in an isolated, disposable sandbox with no production credentials. Obfuscation raises analysis cost; it is never a security boundary.
