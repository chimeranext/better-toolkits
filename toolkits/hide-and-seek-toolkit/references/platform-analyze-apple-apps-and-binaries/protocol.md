# Skill `platform-analyze-apple-apps-and-binaries` — protocol SSOT

## Purpose

Analyze Apple-platform apps/binaries (iOS/macOS Mach-O, Objective-C/Swift metadata, firmware/dyld caches) on authorized targets/devices.

## Authorization gate

Authorization gate: only software you own or hold written permission to analyze; dynamic execution only in an isolated, disposable sandbox with no production credentials. Obfuscation raises analysis cost; it is never a security boundary. Every workflow below assumes that gate (Personal monolith §0).

## When to use / when not

**Use when:** the artifact is a Mach-O app/binary, dyld shared cache, kernelcache, or iOS/macOS firmware you own/are authorized to examine.

**When not:** class-dump is unmaintained since 2019 without Swift support — prefer `ipsw class-dump` per source index. Runtime hooking (objection) requires an authorized, instrumentable target.

## Agent workflow

1. Authorize and scope (device/jailbreak state where runtime work is involved); inventory artifact hash and arch/OS versions.
2. Firmware/cache triage headlessly with ipsw (download/examine firmware, dyld shared caches, kernelcaches, Mach-O).
3. Objective-C headers: ipsw class-dump (maintained path); class-dump only for legacy non-Swift binaries, labeled unmaintained.
4. Native reading: Hopper (commercial GUI; Objective-C/Swift, LLDB/GDB debugging, scripting) or route Mach-O to static-decompile-native-binaries headless surfaces; LLDB scripts by Derek Selander are per-script/arch/version-limited helpers.
5. Device/runtime (authorized only): pymobiledevice3 (CLI/Python API; logs, crashes, packet capture, tunnel requirements vary) and objection (Frida runtime exploration incl. class inspection, method hooking, cert-pinning bypass) — record iOS/version prerequisites.
6. Record the artifact hash (SHA-256), tool name/version, exact command or MCP call, and output files before interpreting results.
7. Separate observed output from inference; mark guessed names, inferred types, and emulator-only behavior as inference.

## Tool table

Tool descriptions are the morluto/awesome-reverse-engineering one-liners (or the Personal-source note where marked); no capability beyond the cited description is claimed. Agent surface prefers CLI/headless/MCP; GUI-only steps are flagged.

| Tool | Description (source one-liner) | Agent surface |
| --- | --- | --- |
| class-dump | Generates Objective-C headers from Mach-O binaries; unmaintained since 2019 and without Swift support, so `ipsw class-dump` is a maintained alternative. | CLI (unmaintained since 2019, no Swift) |
| Hopper | macOS disassembler and decompiler with Objective-C and Swift support, LLDB and GDB debugging, and scripting. Commercial, with a free demo. | GUI (commercial; LLDB/GDB debugging, scripting) |
| ipsw | Command-line toolkit for downloading and examining iOS and macOS firmware, dyld shared caches, kernelcaches, and Mach-O binaries. | CLI (command-line toolkit) |
| LLDB scripts by Derek Selander | LLDB commands, aliases, and Python helpers for Apple-platform investigations; individual scripts have architecture and debugger-version limits. | CLI scripts (LLDB commands/Python helpers) |
| objection | Frida-based toolkit for exploring iOS and Android apps at runtime, including class inspection, method hooking, and certificate-pinning bypass. | CLI toolkit (Frida-based) |
| pymobiledevice3 | CLI and Python API for iOS device services, including logs, crash reports, packet capture, and developer tooling with version-dependent tunnel requirements. | CLI + Python API |

## Evidence to record

- Artifact path, size, SHA-256 (`sha256sum <artifact>`), file/tool versions, and exact commands or MCP calls.
- ipsw/class-dump outputs, binary/app hash + arch, Hopper/LLDB session evidence (GUI steps flagged), device iOS version for runtime findings.
- Inferred vs observed separation: guessed names, inferred types, and emulator/model-only behavior are labeled inference, never fact.

## Limits

Per-script architecture/debugger-version limits (Selander scripts), Swift gaps (class-dump), commercial licensing (Hopper), and version-dependent tunnel requirements (pymobiledevice3). No total-recovery guarantee applies across this toolkit: coverage is tool- and version-dependent (Personal §5).

## Cross-references

[`static-decompile-native-binaries`](../static-decompile-native-binaries/protocol.md); [`debug-step-through-running-code`](../debug-step-through-running-code/protocol.md); [`dynamic-instrument-running-code`](../dynamic-instrument-running-code/protocol.md)

## Migrated from SKILL.md (SSS remediation)

Read and follow the protocol SSOT:

[`references/platform-analyze-apple-apps-and-binaries/protocol.md`](../../references/platform-analyze-apple-apps-and-binaries/protocol.md)

Scope/safety: Authorization gate: only software you own or hold written permission to analyze; dynamic execution only in an isolated, disposable sandbox with no production credentials. Obfuscation raises analysis cost; it is never a security boundary.
