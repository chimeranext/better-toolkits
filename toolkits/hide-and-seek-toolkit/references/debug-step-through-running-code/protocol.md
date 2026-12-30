# Skill `debug-step-through-running-code` — protocol SSOT

## Purpose

Step through running code with a debugger (breakpoints, registers/memory, record-replay, crash dumps) on authorized targets.

## Authorization gate

Authorization gate: only software you own or hold written permission to analyze; dynamic execution only in an isolated, disposable sandbox with no production credentials. Obfuscation raises analysis cost; it is never a security boundary. Every workflow below assumes that gate (Personal monolith §0).

## When to use / when not

**Use when:** static reading is insufficient and execution must be observed/paused on your own software, lab/CTF targets, or a disposable sandbox sample.

**When not:** Never attach to production/third-party processes you do not own; never run untrusted samples outside an isolated disposable environment.

## Agent workflow

1. Authorize and scope; choose environment (static-first; dynamic only in isolated disposable VM/sandbox with no production credentials).
2. Pick by platform/surface: GDB/GEF/pwndbg/LLDB (CLI, scriptable) and rr (record/replay) headless-first on Linux; WinDbg (user/kernel, crash dumps, Time Travel Debugging; WinDbg MCP from 1.2610.1001.0+) on Windows; x64dbg is GUI — use consciously and export session evidence.
3. Script breakpoints/commands where the debugger supports it (GDB scripting explicit in source index); record every hit with registers/memory tied to artifact hash/version.
4. avatar2 (cross-ref, no own skill) can coordinate debuggers/emulators/targets — see domain-emulate-firmware-with-device-models; each endpoint needs its compatible backend.
5. Expand target: if the binary was packed/obfuscated at load, hand integrity questions to dynamic-dump-and-rebuild-running-processes.
6. Record the artifact hash (SHA-256), tool name/version, exact command or MCP call, and output files before interpreting results.
7. Separate observed output from inference; mark guessed names, inferred types, and emulator-only behavior as inference.

## Tool table

Tool descriptions are the morluto/awesome-reverse-engineering one-liners (or the Personal-source note where marked); no capability beyond the cited description is claimed. Agent surface prefers CLI/headless/MCP; GUI-only steps are flagged.

| Tool | Description (source one-liner) | Agent surface |
| --- | --- | --- |
| GDB | Native debugger with scripting and remote-debugging support. | CLI (scripting, remote debugging) |
| GEF | Single-file GDB extension that adds context views, heap inspection, and commands for exploit development and binary analysis. | CLI extension (GDB extension) |
| LLDB | LLVM debugger for native programs, including macOS and iOS development workflows. | CLI debugger |
| pwndbg | Debugger extensions for inspecting memory, assembly, and runtime state during binary analysis. | CLI extensions (debugger extensions) |
| rr | Records and replays Linux process execution for repeatable debugging. | CLI (record/replay) |
| WinDbg | Microsoft debugger for Windows user-mode and kernel debugging, crash dump analysis, and Time Travel Debugging; version 1.2610.1001.0 and later include the official WinDbg MCP server. | GUI/CLI debugger (Windows user/kernel, crash dumps, TTD) |
| x64dbg | Windows user-mode debugger for inspecting native executables and libraries. | GUI (Windows user-mode debugger) |
| WinDbg MCP (access ref) | Official MCP server built into WinDbg 1.2610.1001.0+; supported clients VS Code + GitHub Copilot / Copilot CLI; one active MCP client per session. | MCP server |
| avatar2 (cross-ref) | Coordinates debuggers, emulators, and physical targets; each endpoint needs its compatible backend and hardware. No own skill in v4. | framework (cross-ref) |

## Evidence to record

- Artifact path, size, SHA-256 (`sha256sum <artifact>`), file/tool versions, and exact commands or MCP calls.
- Debugger + version, launch/attach command or MCP call, checkpoint/record files, breakpoint hits with register/memory snapshots at addresses.
- Inferred vs observed separation: guessed names, inferred types, and emulator/model-only behavior are labeled inference, never fact.

## Limits

Version/platform limits per tool (WinDbg MCP needs 1.2610.1001.0+ and one active MCP client per session); anti-debugging checks may detect the session — route to dynamic-neutralize-anti-debug-and-anti-vm-checks (authorized lab only). No total-recovery guarantee applies across this toolkit: coverage is tool- and version-dependent (Personal §5).

## Cross-references

[`dynamic-trace-runtime-events`](../dynamic-trace-runtime-events/protocol.md); [`dynamic-instrument-running-code`](../dynamic-instrument-running-code/protocol.md); [`dynamic-dump-and-rebuild-running-processes`](../dynamic-dump-and-rebuild-running-processes/protocol.md); [`domain-emulate-firmware-with-device-models`](../domain-emulate-firmware-with-device-models/protocol.md)

## Migrated from SKILL.md (SSS remediation)

Read and follow the protocol SSOT:

[`references/debug-step-through-running-code/protocol.md`](../../references/debug-step-through-running-code/protocol.md)

Scope/safety: Authorization gate: only software you own or hold written permission to analyze; dynamic execution only in an isolated, disposable sandbox with no production credentials. Obfuscation raises analysis cost; it is never a security boundary.
