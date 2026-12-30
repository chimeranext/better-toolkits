# Skill `domain-flash-and-dump-chip-memory` — protocol SSOT

## Purpose

Read/write/verify flash chip memory and inspect Espressif firmware images (hardware-in-the-loop, authorized devices only).

## Authorization gate

Authorization gate: only software you own or hold written permission to analyze; dynamic execution only in an isolated, disposable sandbox with no production credentials. Obfuscation raises analysis cost; it is never a security boundary. Every workflow below assumes that gate (Personal monolith §0).

## When to use / when not

**Use when:** a dump must come from (or a verified image must go to) real chip memory, or an Espressif header needs offline inspection.

**When not:** Hardware operations can brick or corrupt devices: verify checksums/hashes, confirm target programmer/chip support, and never flash devices you do not own/manage.

## Agent workflow

1. Authorize and scope the physical device + programmer; record chip/device identity and target image hash.
2. Offline inspection first: esptool `image-info` (headers, segments, checksums, SHA-256; Python 3.10+; note source index: 5.6.0 returns exit 0 for checksum/hash mismatches — check output text, not only exit code).
3. Dump/restore with flashrom through a supported programmer (read/write/verify); esptool serial-bootloader read/flash for Espressif devices.
4. Hash every dump and compare against expected image hashes; record programmer firmware/driver evidence with the dump.
5. Record the artifact hash (SHA-256), tool name/version, exact command or MCP call, and output files before interpreting results.
6. Separate observed output from inference; mark guessed names, inferred types, and emulator-only behavior as inference.

## Tool table

Tool descriptions are the morluto/awesome-reverse-engineering one-liners (or the Personal-source note where marked); no capability beyond the cited description is claimed. Agent surface prefers CLI/headless/MCP; GUI-only steps are flagged.

| Tool | Description (source one-liner) | Agent surface |
| --- | --- | --- |
| flashrom | Reads, writes, and verifies flash chips through supported programmers, for dumping or restoring firmware from hardware. | CLI (via supported programmers; hardware required) |
| esptool | Serial bootloader utility for reading or flashing Espressif devices, with offline `image-info` inspection of firmware headers, segments, checksums, and SHA-256 hashes; requires Python 3.10+, and 5.6.0 returns exit code 0 for checksum/hash mismatches. | CLI (Espressif serial bootloader; hardware for device ops) |

## Evidence to record

- Artifact path, size, SHA-256 (`sha256sum <artifact>`), file/tool versions, and exact commands or MCP calls.
- Programmer + tool versions, chip/device identity, dump file hashes, verify output, and (esptool) image-info text artifacts.
- Inferred vs observed separation: guessed names, inferred types, and emulator/model-only behavior are labeled inference, never fact.

## Limits

Supported-programmer/chip matrices gate everything; esptool exit-code caveat above; a correct dump hash proves bytes read, not semantic correctness of the image. No total-recovery guarantee applies across this toolkit: coverage is tool- and version-dependent (Personal §5).

## Cross-references

[`domain-extract-firmware-filesystems-and-modules`](../domain-extract-firmware-filesystems-and-modules/protocol.md); [`domain-debug-and-probe-on-chip-interfaces`](../domain-debug-and-probe-on-chip-interfaces/protocol.md)

## Migrated from SKILL.md (SSS remediation)

Read and follow the protocol SSOT:

[`references/domain-flash-and-dump-chip-memory/protocol.md`](../../references/domain-flash-and-dump-chip-memory/protocol.md)

Scope/safety: Authorization gate: only software you own or hold written permission to analyze; dynamic execution only in an isolated, disposable sandbox with no production credentials. Obfuscation raises analysis cost; it is never a security boundary.
