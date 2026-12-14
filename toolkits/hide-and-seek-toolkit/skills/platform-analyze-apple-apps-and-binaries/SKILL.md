---
name: platform-analyze-apple-apps-and-binaries
description: >
  Analyze Apple-platform apps/binaries (iOS/macOS Mach-O, Objective-C/Swift metadata, firmware/dyld caches) on authorized targets/devices. Use when: the artifact is a Mach-O app/binary, dyld shared cache, kernelcache, or iOS/macOS firmware you own/are authorized to examine. Triggers on: `iOS app`, `Mach-O`, `class-dump`, `ipsw`, `Hopper`, `objection`, `dyld cache`. See references/platform-analyze-apple-apps-and-binaries/protocol.md.
---

# platform-analyze-apple-apps-and-binaries

Read and follow the protocol SSOT:

[`references/platform-analyze-apple-apps-and-binaries/protocol.md`](../../references/platform-analyze-apple-apps-and-binaries/protocol.md)

Scope/safety: Authorization gate: only software you own or hold written permission to analyze; dynamic execution only in an isolated, disposable sandbox with no production credentials. Obfuscation raises analysis cost; it is never a security boundary.
