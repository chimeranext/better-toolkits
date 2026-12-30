# Skill `domain-emulate-and-interact-with-external-devices` — protocol SSOT

## Purpose

Emulate/interact with external USB devices and RFID/NFC targets (device emulation, proxying, research clients) on authorized hardware.

## Authorization gate

Authorization gate: only software you own or hold written permission to analyze; dynamic execution only in an isolated, disposable sandbox with no production credentials. Obfuscation raises analysis cost; it is never a security boundary. Every workflow below assumes that gate (Personal monolith §0).

## When to use / when not

**Use when:** a host must talk to a virtual/proxied USB device or an RFID/NFC target must be interrogated with matching research hardware.

**When not:** Client/firmware/device variants must match (Proxmark3 source index); Facedancer 3.x drops legacy scripts and backend capabilities vary. Only on hardware/targets you own or are authorized to test.

## Agent workflow

1. Authorize and scope hardware + target; record versions/variants before connecting anything.
2. USB device emulation/proxy: Facedancer (Python framework, compatible hardware, GNU/Linux; 3.x backend variance noted).
3. RFID/NFC research: Proxmark3 client + firmware for compatible hardware; verify client/firmware/device variant match first.
4. Record transactions at the protocol layer (domain-capture-and-decode-hardware-signals) so device behavior claims cite captures, not impressions.
5. Record the artifact hash (SHA-256), tool name/version, exact command or MCP call, and output files before interpreting results.
6. Separate observed output from inference; mark guessed names, inferred types, and emulator-only behavior as inference.

## Tool table

Tool descriptions are the morluto/awesome-reverse-engineering one-liners (or the Personal-source note where marked); no capability beyond the cited description is claimed. Agent surface prefers CLI/headless/MCP; GUI-only steps are flagged.

| Tool | Description (source one-liner) | Agent surface |
| --- | --- | --- |
| Facedancer | Python USB device-emulation and proxy framework for compatible hardware on GNU/Linux; 3.x does not support legacy scripts and backend capabilities vary. | framework (Python USB emulation/proxy, GNU/Linux) |
| Proxmark3 | RFID and NFC research client and firmware for compatible Proxmark3 hardware; client, firmware, and device variants need to match. | client + firmware (compatible hardware required) |

## Evidence to record

- Artifact path, size, SHA-256 (`sha256sum <artifact>`), file/tool versions, and exact commands or MCP calls.
- Hardware + firmware/client versions, variant-match evidence, session/transaction logs, and capture files per interaction.
- Inferred vs observed separation: guessed names, inferred types, and emulator/model-only behavior are labeled inference, never fact.

## Limits

Variant/backend mismatch is the common failure mode (both tools state it); emulation fidelity is backend-limited. No total-recovery guarantee applies across this toolkit: coverage is tool- and version-dependent (Personal §5).

## Cross-references

[`domain-capture-and-decode-hardware-signals`](../domain-capture-and-decode-hardware-signals/protocol.md)

## Migrated from SKILL.md (SSS remediation)

Read and follow the protocol SSOT:

[`references/domain-emulate-and-interact-with-external-devices/protocol.md`](../../references/domain-emulate-and-interact-with-external-devices/protocol.md)

Scope/safety: Authorization gate: only software you own or hold written permission to analyze; dynamic execution only in an isolated, disposable sandbox with no production credentials. Obfuscation raises analysis cost; it is never a security boundary.
