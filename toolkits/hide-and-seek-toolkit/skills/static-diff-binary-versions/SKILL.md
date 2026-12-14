---
name: static-diff-binary-versions
description: >
  Diff two builds of a binary and transfer analysis between versions (similar functions, patch changes). Use when: comparing builds, auditing a patch, or transferring names/comments from a analyzed build to a new one you are authorized to analyze. Triggers on: `diff binario`, `comparar builds`, `BinDiff`, `ghidriff`, `patch analysis`, `diaphora`. See references/static-diff-binary-versions/protocol.md.
---

# static-diff-binary-versions

Read and follow the protocol SSOT:

[`references/static-diff-binary-versions/protocol.md`](../../references/static-diff-binary-versions/protocol.md)

Scope/safety: Authorization gate: only software you own or hold written permission to analyze; dynamic execution only in an isolated, disposable sandbox with no production credentials. Obfuscation raises analysis cost; it is never a security boundary.
