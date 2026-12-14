---
name: identify-artifact-format-capabilities-and-mitigations
description: >
  Identify what an artifact is (format, compiler/packer, capabilities, hardening mitigations, embedded strings) before any deeper analysis. Use when: triaging an unknown file or executable you are authorized to analyze, when a decompiler fails, or when you need PE/ELF/Mach-O properties (mitigations, capabilities, obfuscated strings) as a first pass. Triggers on: `identificar formato`, `triaje binario`, `checksec`, `capa capacidades`, `strings ofuscadas`, `que es este archivo`. See references/identify-artifact-format-capabilities-and-mitigations/protocol.md.
---

# identify-artifact-format-capabilities-and-mitigations

Read and follow [`references/identify-artifact-format-capabilities-and-mitigations/protocol.md`](../../references/identify-artifact-format-capabilities-and-mitigations/protocol.md) (protocol SSOT). Scope: Scope/safety: Authorization gate: only software you own or hold written permission to analyze; dynamic execution only in an isolated, disposable sandbox...
