# Skill `emulate-code-off-host` — protocol SSOT

## Purpose

Emulate code off-host (CPU/OS models, whole-system record/replay) when the real platform is unavailable, unsafe, or too slow to step through.

## Authorization gate

Authorization gate: only software you own or hold written permission to analyze; dynamic execution only in an isolated, disposable sandbox with no production credentials. Obfuscation raises analysis cost; it is never a security boundary. Every workflow below assumes that gate (Personal monolith §0).

## When to use / when not

**Use when:** authorized code must run without its native OS/architecture, or a function/CPU slice must be executed in isolation.

**When not:** Emulated behavior is modeled behavior: OS/API coverage limits conclusions; flare-emu is archived and its host APIs must match the archived source.

## Agent workflow

1. Authorize and scope; sandbox the inputs (emulation is not a safety boundary for untrusted samples).
2. Pick by scope: Unicorn (CPU emulation library) for instruction/function slices; Qiling (OS services model) for scripts; flare-emu (archived IDA/Rizin/radare2 helper) only with matching host APIs; PANDA (QEMU whole-system record/replay + taint) and S2E (selective symbolic execution across OS boundaries; Linux host + prepared guest images) for system-level work.
3. Record architecture, memory map, OS/API models, and input files as part of the experiment definition.
4. Cross-check emulated results concretely where possible (debug skill / native run in sandbox); label emulator-only findings as inference.
5. Record the artifact hash (SHA-256), tool name/version, exact command or MCP call, and output files before interpreting results.
6. Separate observed output from inference; mark guessed names, inferred types, and emulator-only behavior as inference.

## Tool table

Tool descriptions are the morluto/awesome-reverse-engineering one-liners (or the Personal-source note where marked); no capability beyond the cited description is claimed. Agent surface prefers CLI/headless/MCP; GUI-only steps are flagged.

| Tool | Description (source one-liner) | Agent surface |
| --- | --- | --- |
| Qiling | Emulates binaries with operating-system services for scripted runtime analysis. | library/framework (emulation with OS models) |
| Unicorn | CPU emulation library for executing and instrumenting machine code across architectures. | library (CPU emulation) |
| flare-emu | Archived Unicorn-based emulation helper for IDA Pro, Rizin, and radare2 scripting; analysis-host APIs and Python bindings must match the archived source. | helper/plugin (archived; IDA/Rizin/radare2 scripting) |
| PANDA | QEMU-based whole-system record/replay and analysis framework with taint-analysis plugins; analysis depends on supported guest architectures, recordings, and matching plugins. | framework (QEMU-based record/replay) |
| S2E | Selective symbolic-execution platform for analyzing programs across OS boundaries; requires a supported Linux host, the S2E toolchain, and prepared guest images. | platform/tool (selective symbolic execution) |

## Evidence to record

- Artifact path, size, SHA-256 (`sha256sum <artifact>`), file/tool versions, and exact commands or MCP calls.
- Emulator framework + version, arch/OS model configuration, input/memory-map files, execution log, and concrete-verification status per finding.
- Inferred vs observed separation: guessed names, inferred types, and emulator/model-only behavior are labeled inference, never fact.

## Limits

Coverage and fidelity vary by arch/plugin/recording (PANDA depends on supported guests/recordings/plugins; S2E needs supported Linux host, toolchain, guest images; flare-emu archived). No total-recovery guarantee applies across this toolkit: coverage is tool- and version-dependent (Personal §5).

## Cross-references

[`formal-execute-symbolically-and-solve`](../formal-execute-symbolically-and-solve/protocol.md); [`debug-step-through-running-code`](../debug-step-through-running-code/protocol.md); [`domain-emulate-firmware-with-device-models`](../domain-emulate-firmware-with-device-models/protocol.md)

## Migrated from SKILL.md (SSS remediation)

Read and follow the protocol SSOT:

[`references/emulate-code-off-host/protocol.md`](../../references/emulate-code-off-host/protocol.md)

Scope/safety: Authorization gate: only software you own or hold written permission to analyze; dynamic execution only in an isolated, disposable sandbox with no production credentials. Obfuscation raises analysis cost; it is never a security boundary.
