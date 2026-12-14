---
name: domain-extract-firmware-filesystems-and-modules
description: >
  Extract filesystems, modules, and embedded content from firmware images (including nested archives and UEFI volumes). Use when: a firmware image must be opened into files/modules before analysis, on images you own/are authorized to examine. Triggers on: `extraer firmware`, `Binwalk`, `unblob`, `UEFITool`, `filesystem firmware`. See references/domain-extract-firmware-filesystems-and-modules/protocol.md.
---

# domain-extract-firmware-filesystems-and-modules

Read and follow the protocol SSOT:

[`references/domain-extract-firmware-filesystems-and-modules/protocol.md`](../../references/domain-extract-firmware-filesystems-and-modules/protocol.md)

Scope/safety: Authorization gate: only software you own or hold written permission to analyze; dynamic execution only in an isolated, disposable sandbox with no production credentials. Obfuscation raises analysis cost; it is never a security boundary.
