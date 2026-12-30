# Skill `domain-debug-and-probe-on-chip-interfaces` — protocol SSOT

## Purpose

Debug and probe on-chip hardware interfaces (SWD/JTAG and programmable digital buses) on authorized boards.

## Authorization gate

Authorization gate: only software you own or hold written permission to analyze; dynamic execution only in an isolated, disposable sandbox with no production credentials. Obfuscation raises analysis cost; it is never a security boundary. Every workflow below assumes that gate (Personal monolith §0).

## When to use / when not

**Use when:** firmware must be halted/stepped on real silicon or digital buses must be probed/interacted with interactively.

**When not:** Requires compatible hardware (debug probe / Glasgow hardware) and board-level authorization; probe connections can disturb timing-sensitive targets.

## Agent workflow

1. Authorize and scope the board/probe; record board revision, target voltage/interface, and probe firmware.
2. On-chip debug/flash access: OpenOCD (connects to hardware debug interfaces for debugging + flash).
3. Programmable bus interaction: Glasgow Interface Explorer applets (requires Glasgow hardware) for probing/interacting with digital buses.
4. Coordinate with emulators/targets via avatar2 cross-ref (domain-emulate-firmware-with-device-models) when a backend exists; record endpoint pairings.
5. Correlate halted/stepped state back to firmware addresses from static skills; probe-only observations without address evidence stay labeled as such.
6. Record the artifact hash (SHA-256), tool name/version, exact command or MCP call, and output files before interpreting results.
7. Separate observed output from inference; mark guessed names, inferred types, and emulator-only behavior as inference.

## Tool table

Tool descriptions are the morluto/awesome-reverse-engineering one-liners (or the Personal-source note where marked); no capability beyond the cited description is claimed. Agent surface prefers CLI/headless/MCP; GUI-only steps are flagged.

| Tool | Description (source one-liner) | Agent surface |
| --- | --- | --- |
| OpenOCD | Connects to hardware debug interfaces for on-chip debugging and flash access. | CLI/server (hardware debug interfaces) |
| Glasgow Interface Explorer | Programmable hardware interface explorer with applets for probing and interacting with digital buses; requires Glasgow hardware. | hardware + tool (requires Glasgow hardware) |

## Evidence to record

- Artifact path, size, SHA-256 (`sha256sum <artifact>`), file/tool versions, and exact commands or MCP calls.
- Probe + firmware versions, OpenOCD/Glasgow session logs, target/board identity, halt/register/memory evidence tied to firmware hash.
- Inferred vs observed separation: guessed names, inferred types, and emulator/model-only behavior are labeled inference, never fact.

## Limits

Hardware prerequisites are absolute (Glasgow hardware; compatible debug probe); interface electricals/version variance can silently mislead — verify with a known-good register/memory check. No total-recovery guarantee applies across this toolkit: coverage is tool- and version-dependent (Personal §5).

## Cross-references

[`domain-flash-and-dump-chip-memory`](../domain-flash-and-dump-chip-memory/protocol.md); [`domain-emulate-firmware-with-device-models`](../domain-emulate-firmware-with-device-models/protocol.md); [`debug-step-through-running-code`](../debug-step-through-running-code/protocol.md)

## Migrated from SKILL.md (SSS remediation)

Read and follow the protocol SSOT:

[`references/domain-debug-and-probe-on-chip-interfaces/protocol.md`](../../references/domain-debug-and-probe-on-chip-interfaces/protocol.md)

Scope/safety: Authorization gate: only software you own or hold written permission to analyze; dynamic execution only in an isolated, disposable sandbox with no production credentials. Obfuscation raises analysis cost; it is never a security boundary.
