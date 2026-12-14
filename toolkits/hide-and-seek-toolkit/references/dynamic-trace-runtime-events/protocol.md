# Skill `dynamic-trace-runtime-events` — protocol SSOT

## Purpose

Observe a running program without modifying it (syscalls, function calls, kernel/user probes, Windows activity).

## Authorization gate

Authorization gate: only software you own or hold written permission to analyze; dynamic execution only in an isolated, disposable sandbox with no production credentials. Obfuscation raises analysis cost; it is never a security boundary. Every workflow below assumes that gate (Personal monolith §0).

## When to use / when not

**Use when:** you need a runtime evidence trail (calls, syscalls, timing, file/registry/network effects) on an authorized target in a sandbox.

**When not:** Observation is not instrumentation: if the target must be changed to reveal behavior, use dynamic-instrument-running-code instead. Some views need elevation and may alter the observed system.

## Agent workflow

1. Authorize and scope; isolated disposable environment for untrusted samples; inventory artifact/process hash and version.
2. Headless-first: strace / bpftrace / uftrace / TinyTracer (Pin-based) CLI traces; Sysinternals Suite and System Informer are GUI-leaning Windows observers — record them as such and export logs.
3. Trace the smallest sufficient slice (process, syscall set, time window); record probe availability/permissions (bpftrace depends on host kernel).
4. Correlate trace lines to static addresses/symbols from static-decompile-native-binaries; mark unmapped lines as unresolved, not guessed.
5. Record the artifact hash (SHA-256), tool name/version, exact command or MCP call, and output files before interpreting results.
6. Separate observed output from inference; mark guessed names, inferred types, and emulator-only behavior as inference.

## Tool table

Tool descriptions are the morluto/awesome-reverse-engineering one-liners (or the Personal-source note where marked); no capability beyond the cited description is claimed. Agent surface prefers CLI/headless/MCP; GUI-only steps are flagged.

| Tool | Description (source one-liner) | Agent surface |
| --- | --- | --- |
| bpftrace | Linux eBPF tracing language for observing kernel and user-space functions; available probes and permissions depend on the host kernel. | CLI (eBPF tracing language) |
| strace | Linux system-call tracer for inspecting process I/O, signals, syscall arguments, and return values. | CLI |
| Sysinternals Suite | Microsoft utilities, including Process Monitor, Process Explorer, and Autoruns, for observing process, file, registry, and network activity on Windows. | GUI/CLI utilities (Microsoft Sysinternals) |
| System Informer | Windows 10+ process and system inspector for handles, memory, services, and related kernel information; some views require elevated access. | GUI |
| TinyTracer | Intel Pin tool for tracing execution and selected function or API calls; use the documented platform build and a matching Pin kit. | CLI tool via Intel Pin |
| uftrace | Linux function-call tracer for C/C++, Rust, and Python, with call graphs and timing data; native-code coverage depends on instrumentation or supported dynamic tracing. | CLI |

## Evidence to record

- Artifact path, size, SHA-256 (`sha256sum <artifact>`), file/tool versions, and exact commands or MCP calls.
- Trace files with tool+version, command line, target hash/version, timestamps, and address/symbol correlation notes.
- Inferred vs observed separation: guessed names, inferred types, and emulator/model-only behavior are labeled inference, never fact.

## Limits

Coverage depends on host kernel, permissions, and instrumentation (uftrace native coverage depends on instrumentation/dynamic tracing; TinyTracer needs matching Pin kit; System Informer some views need elevation). No total-recovery guarantee applies across this toolkit: coverage is tool- and version-dependent (Personal §5).

## Cross-references

[`dynamic-instrument-running-code`](../dynamic-instrument-running-code/protocol.md); [`debug-step-through-running-code`](../debug-step-through-running-code/protocol.md)

## Migrated from SKILL.md (SSS remediation)

Read and follow the protocol SSOT:

[`references/dynamic-trace-runtime-events/protocol.md`](../../references/dynamic-trace-runtime-events/protocol.md)

Scope/safety: Authorization gate: only software you own or hold written permission to analyze; dynamic execution only in an isolated, disposable sandbox with no production credentials. Obfuscation raises analysis cost; it is never a security boundary.
