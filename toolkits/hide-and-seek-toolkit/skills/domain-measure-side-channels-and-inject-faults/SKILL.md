---
name: domain-measure-side-channels-and-inject-faults
description: >
  Measure side channels (power analysis traces) and inject faults (glitching) against authorized hardware targets. Use when: leakage/fault behavior of a specific device under test must be captured experimentally, with capture/target hardware present. Triggers on: `ChipWhisperer`, `power analysis`, `fault injection`, `side channel`, `glitching`, `canal lateral`. See references/domain-measure-side-channels-and-inject-faults/protocol.md.
---

# domain-measure-side-channels-and-inject-faults

Read and follow the protocol SSOT:

[`references/domain-measure-side-channels-and-inject-faults/protocol.md`](../../references/domain-measure-side-channels-and-inject-faults/protocol.md)

Scope/safety: Authorization gate: only software you own or hold written permission to analyze; dynamic execution only in an isolated, disposable sandbox with no production credentials. Obfuscation raises analysis cost; it is never a security boundary.
