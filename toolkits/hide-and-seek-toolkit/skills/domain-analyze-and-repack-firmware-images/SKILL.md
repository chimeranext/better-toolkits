---
name: domain-analyze-and-repack-firmware-images
description: >
  Analyze, compare, modify, and repack firmware images as engineered artifacts (unpack → analyze → rebuild with lineage). Use when: a firmware image needs security analysis, cross-version comparison, or a modified-but-reproducible repack for authorized testing. Triggers on: `analizar firmware`, `OFRAK`, `FACT`, `EMBA`, `ripcord`, `repack firmware`. See references/domain-analyze-and-repack-firmware-images/protocol.md.
---

# domain-analyze-and-repack-firmware-images

Read and follow the protocol SSOT:

[`references/domain-analyze-and-repack-firmware-images/protocol.md`](../../references/domain-analyze-and-repack-firmware-images/protocol.md)

Scope/safety: Authorization gate: only software you own or hold written permission to analyze; dynamic execution only in an isolated, disposable sandbox with no production credentials. Obfuscation raises analysis cost; it is never a security boundary.
