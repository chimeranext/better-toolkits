# Skill `dynamic-instrument-running-code` — protocol SSOT

## Purpose

Modify/inject into a running program through dynamic binary instrumentation (trace calls, inspect data, hook/change behavior) on authorized targets.

## Authorization gate

Authorization gate: only software you own or hold written permission to analyze; dynamic execution only in an isolated, disposable sandbox with no production credentials. Obfuscation raises analysis cost; it is never a security boundary. Every workflow below assumes that gate (Personal monolith §0).

## When to use / when not

**Use when:** observation alone cannot reveal decrypted strings, resolved targets, or returned values, and the scoped lab target may be instrumented.

**When not:** Injection changes the target: never instrument production or third-party processes you do not own; expect anti-instrumentation detection and record it as a finding, not a failure to hide.

## Agent workflow

1. Authorize and scope; sandbox only; inventory target hash/version and instrumentation prerequisites before attaching.
2. Choose surface: Frida (+ r2frida radare2 plugin) for script injection; Intel Pin / DynamoRIO / QBDI (DBI frameworks, C++/Python APIs) for instruction-level tools. TinyTracer-style Pin tools belong to dynamic-trace-runtime-events when only observing.
3. Start read-only (trace/inspect), then change behavior only as scoped; save every injected script with the trace it produced.
4. For packed/protected processes, dump/rebuild first (dynamic-dump-and-rebuild-running-processes) and instrument the dumped image where possible.
5. Budget LLM-assisted dynamic work explicitly: checkpoint findings to files so progress survives context resets (Personal S6).
6. Record the artifact hash (SHA-256), tool name/version, exact command or MCP call, and output files before interpreting results.
7. Separate observed output from inference; mark guessed names, inferred types, and emulator-only behavior as inference.

## Tool table

Tool descriptions are the morluto/awesome-reverse-engineering one-liners (or the Personal-source note where marked); no capability beyond the cited description is claimed. Agent surface prefers CLI/headless/MCP; GUI-only steps are flagged.

| Tool | Description (source one-liner) | Agent surface |
| --- | --- | --- |
| DynamoRIO | Dynamic binary instrumentation platform for building tools that observe or modify instructions at runtime, with bundled tracing and memory-checking tools. | framework/library (DBI platform) |
| Frida | Injects scripts into running processes to trace calls, inspect data, and change behavior. | library/CLI instrumentation (script injection) |
| Intel Pin | Dynamic binary instrumentation framework for writing analysis tools for x86 and x86-64 programs on Linux and Windows; closed source, free for any use. | framework (closed source, free for any use) |
| QBDI | LLVM-based dynamic binary instrumentation framework for x86, x86-64, ARM, and AArch64, with C, C++, and Python APIs and Frida integration. | library/framework (C++/Python APIs) |
| r2frida | radare2 plugin for Frida-backed process inspection and instrumentation; requires a compatible radare2 build and a working Frida session with the target. | CLI plugin (radare2 plugin, requires Frida session) |

## Evidence to record

- Artifact path, size, SHA-256 (`sha256sum <artifact>`), file/tool versions, and exact commands or MCP calls.
- Instrumentation framework + version, injected script files, hook/attach points (addresses/symbols), captured arguments/returns/strings tied to target hash.
- Inferred vs observed separation: guessed names, inferred types, and emulator/model-only behavior are labeled inference, never fact.

## Limits

Prerequisites are strict in the source index: r2frida needs compatible radare2 + working Frida session; QBDI/Intel Pin/DynamoRIO API/toolchain compatibility varies; anti-analysis checks may detect instrumentation. No total-recovery guarantee applies across this toolkit: coverage is tool- and version-dependent (Personal §5).

## Cross-references

[`dynamic-trace-runtime-events`](../dynamic-trace-runtime-events/protocol.md); [`dynamic-dump-and-rebuild-running-processes`](../dynamic-dump-and-rebuild-running-processes/protocol.md); [`dynamic-neutralize-anti-debug-and-anti-vm-checks`](../dynamic-neutralize-anti-debug-and-anti-vm-checks/protocol.md)

## Migrated from SKILL.md (SSS remediation)

Read and follow the protocol SSOT:

[`references/dynamic-instrument-running-code/protocol.md`](../../references/dynamic-instrument-running-code/protocol.md)

Scope/safety: Authorization gate: only software you own or hold written permission to analyze; dynamic execution only in an isolated, disposable sandbox with no production credentials. Obfuscation raises analysis cost; it is never a security boundary.
