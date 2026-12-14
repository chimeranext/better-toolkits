---
name: domain-emulate-firmware-with-device-models
description: >
  Emulate firmware with device/peripheral models (user-mode helpers to whole-system simulation) for authorized dynamic analysis. Use when: firmware must execute without (or before) real hardware, with repeatable peripheral models and debugger attachment. Triggers on: `emular firmware`, `QEMU firmware`, `FirmAE`, `Renode`, `rehosting`, `HALucinator`, `avatar2`. See references/domain-emulate-firmware-with-device-models/protocol.md.
---

# domain-emulate-firmware-with-device-models

Read and follow the protocol SSOT:

[`references/domain-emulate-firmware-with-device-models/protocol.md`](../../references/domain-emulate-firmware-with-device-models/protocol.md)

Scope/safety: Authorization gate: only software you own or hold written permission to analyze; dynamic execution only in an isolated, disposable sandbox with no production credentials. Obfuscation raises analysis cost; it is never a security boundary.
