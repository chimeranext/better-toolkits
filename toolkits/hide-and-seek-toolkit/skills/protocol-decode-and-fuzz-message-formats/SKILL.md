---
name: protocol-decode-and-fuzz-message-formats
description: >
  Decode and fuzz undocumented message formats and protocols (fields, wire types, state) from captures and live services you are authorized to test. Use when: a proprietary/binary protocol must be inferred from traffic or a reconstructed message format must be tested against a live authorized service. Triggers on: `protocolo`, `fuzzing`, `boofuzz`, `Netzob`, `Scapy`, `protobuf decoder`, `decode mensajes`. See references/protocol-decode-and-fuzz-message-formats/protocol.md.
---

# protocol-decode-and-fuzz-message-formats

Read and follow [`references/protocol-decode-and-fuzz-message-formats/protocol.md`](../../references/protocol-decode-and-fuzz-message-formats/protocol.md) (protocol SSOT). Scope: Scope/safety: Authorization gate: only software you own or hold written permission to analyze; dynamic execution only in an isolated, disposable sandbox...
