---
name: domain-capture-and-decode-hardware-signals
description: >
  Capture and decode hardware signals and USB traffic (logic analyzers, protocol decoders, USB 2.0 captures). Use when: the question is on the wire/pins (bus transactions, USB descriptors/fields) from authorized hardware captures. Triggers on: `sigrok`, `Packetry`, `analizar USB`, `captura lógica`, `decode señales`, `usb-rea`. See references/domain-capture-and-decode-hardware-signals/protocol.md.
---

# domain-capture-and-decode-hardware-signals

Read and follow the protocol SSOT:

[`references/domain-capture-and-decode-hardware-signals/protocol.md`](../../references/domain-capture-and-decode-hardware-signals/protocol.md)

Scope/safety: Authorization gate: only software you own or hold written permission to analyze; dynamic execution only in an isolated, disposable sandbox with no production credentials. Obfuscation raises analysis cost; it is never a security boundary.
