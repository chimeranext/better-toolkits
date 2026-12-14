---
name: domain-emulate-and-interact-with-external-devices
description: >
  Emulate/interact with external USB devices and RFID/NFC targets (device emulation, proxying, research clients) on authorized hardware. Use when: a host must talk to a virtual/proxied USB device or an RFID/NFC target must be interrogated with matching research hardware. Triggers on: `Facedancer`, `Proxmark3`, `emular USB`, `RFID`, `NFC`, `dispositivo externo`. See references/domain-emulate-and-interact-with-external-devices/protocol.md.
---

# domain-emulate-and-interact-with-external-devices

Read and follow the protocol SSOT:

[`references/domain-emulate-and-interact-with-external-devices/protocol.md`](../../references/domain-emulate-and-interact-with-external-devices/protocol.md)

Scope/safety: Authorization gate: only software you own or hold written permission to analyze; dynamic execution only in an isolated, disposable sandbox with no production credentials. Obfuscation raises analysis cost; it is never a security boundary.
