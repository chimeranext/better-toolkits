# Skill `domain-emulate-firmware-with-device-models` — protocol SSOT

## Purpose

Emulate firmware with device/peripheral models (user-mode helpers to whole-system simulation) for authorized dynamic analysis.

## Authorization gate

Authorization gate: only software you own or hold written permission to analyze; dynamic execution only in an isolated, disposable sandbox with no production credentials. Obfuscation raises analysis cost; it is never a security boundary. Every workflow below assumes that gate (Personal monolith §0).

## When to use / when not

**Use when:** firmware must execute without (or before) real hardware, with repeatable peripheral models and debugger attachment.

**When not:** avatar2 has no own skill (v4): it is a coordinator cross-ref here and in debug-step-through-running-code, and every endpoint needs its compatible backend/hardware.

## Agent workflow

1. Authorize and scope; inventory firmware hash/arch and required peripherals/services.
2. Pick scope: QEMU (machine emulator, GDB stub) for system/user emulation; FirmAE (Linux router/IP-camera firmware, heuristics improve full-system success); Renode (scriptable platform/peripheral models, repeatable debugging); HALucinator (rehosting replacing HAL calls with models — target handlers/config required).
3. avatar2 (cross-ref): coordinate debuggers/emulators/physical targets through it when backends match; record each endpoint/backend pairing as evidence configuration.
4. Define peripheral models, network services, and inputs explicitly; anything the model does not implement is unobserved behavior, not absent behavior.
5. Hand chip-level access to domain-debug-and-probe-on-chip-interfaces / domain-flash-and-dump-chip-memory; hand static audit to domain-analyze-and-repack-firmware-images.
6. Record the artifact hash (SHA-256), tool name/version, exact command or MCP call, and output files before interpreting results.
7. Separate observed output from inference; mark guessed names, inferred types, and emulator-only behavior as inference.

## Tool table

Tool descriptions are the morluto/awesome-reverse-engineering one-liners (or the Personal-source note where marked); no capability beyond the cited description is claimed. Agent surface prefers CLI/headless/MCP; GUI-only steps are flagged.

| Tool | Description (source one-liner) | Agent surface |
| --- | --- | --- |
| QEMU | Machine emulator for running firmware and programs built for other architectures, with a GDB stub for debugging. | CLI/emulator (GDB stub) |
| FirmAE | Emulates Linux-based router and IP camera firmware for dynamic analysis, using heuristics that make full-system emulation succeed more often. | emulation platform/tool |
| Renode | Embedded-system simulator with scriptable platform and peripheral models for repeatable firmware debugging and observation. | simulator (scriptable platform/peripheral models) |
| HALucinator | Firmware-rehosting framework that replaces selected hardware-abstraction-layer calls with models; requires its emulation toolchain and target-specific handlers or configuration. | framework (rehosting; target handlers required) |
| avatar2 | Coordinates debuggers, emulators, and physical targets for embedded analysis; each endpoint needs its own compatible backend and any associated hardware. | framework (coordinates debuggers/emulators/targets; backends required) |

## Evidence to record

- Artifact path, size, SHA-256 (`sha256sum <artifact>`), file/tool versions, and exact commands or MCP calls.
- Emulator/simulator + version, platform/peripheral model files, firmware hash, run/debug logs (GDB stub sessions), and model-coverage notes per finding.
- Inferred vs observed separation: guessed names, inferred types, and emulator/model-only behavior are labeled inference, never fact.

## Limits

Heuristic/full-system limits explicit (FirmAE heuristics; HALucinator needs toolchain + target handlers; Renode platform models must exist for the target; avatar2 backends/hardware must match). No total-recovery guarantee applies across this toolkit: coverage is tool- and version-dependent (Personal §5).

## Cross-references

[`domain-extract-firmware-filesystems-and-modules`](../domain-extract-firmware-filesystems-and-modules/protocol.md); [`domain-debug-and-probe-on-chip-interfaces`](../domain-debug-and-probe-on-chip-interfaces/protocol.md); [`debug-step-through-running-code`](../debug-step-through-running-code/protocol.md)

## Migrated from SKILL.md (SSS remediation)

Read and follow the protocol SSOT:

[`references/domain-emulate-firmware-with-device-models/protocol.md`](../../references/domain-emulate-firmware-with-device-models/protocol.md)

Scope/safety: Authorization gate: only software you own or hold written permission to analyze; dynamic execution only in an isolated, disposable sandbox with no production credentials. Obfuscation raises analysis cost; it is never a security boundary.
