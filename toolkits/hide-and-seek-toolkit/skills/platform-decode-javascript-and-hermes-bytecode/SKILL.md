---
name: platform-decode-javascript-and-hermes-bytecode
description: >
  Decode JavaScript bytecode formats that are not plain JS text (React Native Hermes bytecode .hbc, V8 Bytenode/Electron .jsc snapshots). Use when: the artifact is Hermes bytecode or a .jsc snapshot from an authorized app/bundle and pseudo-JS/structure recovery is needed. Triggers on: `Hermes bytecode`, `hermes-dec`, `React Native bytecode`, `.jsc`, `jscdec`, `Bytenode`. See references/platform-decode-javascript-and-hermes-bytecode/protocol.md.
---

# platform-decode-javascript-and-hermes-bytecode

Read and follow the protocol SSOT:

[`references/platform-decode-javascript-and-hermes-bytecode/protocol.md`](../../references/platform-decode-javascript-and-hermes-bytecode/protocol.md)

Scope/safety: Authorization gate: only software you own or hold written permission to analyze; dynamic execution only in an isolated, disposable sandbox with no production credentials. Obfuscation raises analysis cost; it is never a security boundary.
