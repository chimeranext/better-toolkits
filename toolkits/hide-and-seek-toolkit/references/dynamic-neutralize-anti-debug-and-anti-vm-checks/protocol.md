# Skill `dynamic-neutralize-anti-debug-and-anti-vm-checks` — protocol SSOT

## Purpose

Understand and, in an authorized lab, neutralize anti-debug / anti-VM / anti-hook checks that block your own analysis.

## Authorization gate

Authorization gate: only software you own or hold written permission to analyze; dynamic execution only in an isolated, disposable sandbox with no production credentials. Obfuscation raises analysis cost; it is never a security boundary. Every workflow below assumes that gate (Personal monolith §0).

## When to use / when not

**Use when:** a scoped lab sample detects the debugger/environment and refuses to run its real logic, and you own/have written permission for that target.

**When not:** This is not a license to defeat protections in third-party software. Al-Khaser is a proof-of-concept suite for exercising checks (learning/detection), not a turnkey bypass.

## Agent workflow

1. Authorize and scope in writing; isolated disposable environment only (§0 gate — see protect-design-obfuscation-and-verify-builds).
2. Inventory which checks fire first (debugger detection, VM/emulator, hooks, timing) from traces (dynamic-trace-runtime-events) before changing anything.
3. Use Al-Khaser-style exercises to learn the check catalog on samples you control; map each observed check to the tool/plugin that addresses it (e.g. ScyllaHide for x64dbg/OllyDbg/IDA user-mode checks).
4. Apply ScyllaHide (matching debugger/plugin versions required) or equivalent scoped neutralization; record every patched check with its evidence address.
5. Re-run the original workflow and show the new behavior is the target's own logic, not your patch's artifact.
6. Record the artifact hash (SHA-256), tool name/version, exact command or MCP call, and output files before interpreting results.
7. Separate observed output from inference; mark guessed names, inferred types, and emulator-only behavior as inference.

## Tool table

Tool descriptions are the morluto/awesome-reverse-engineering one-liners (or the Personal-source note where marked); no capability beyond the cited description is claimed. Agent surface prefers CLI/headless/MCP; GUI-only steps are flagged.

| Tool | Description (source one-liner) | Agent surface |
| --- | --- | --- |
| ScyllaHide | Windows x86/x64 user-mode anti-anti-debugging library with x64dbg, OllyDbg, and IDA integrations; debugger and plugin versions must match. | plugin/library (x64dbg/OllyDbg/IDA integrations) |
| Al-Khaser | Windows proof-of-concept suite for exercising anti-debugging, anti-VM, anti-hooking, and other analysis-environment checks. | proof-of-concept suite (exercises anti-analysis checks) |

## Evidence to record

- Artifact path, size, SHA-256 (`sha256sum <artifact>`), file/tool versions, and exact commands or MCP calls.
- Check inventory (which protections fired, evidence), neutralization tool+version, per-check change log tied to addresses, and before/after behavior traces.
- Inferred vs observed separation: guessed names, inferred types, and emulator/model-only behavior are labeled inference, never fact.

## Limits

Debugger/plugin versions must match (ScyllaHide source index); coverage varies by product/platform; kernel-mode and tamper checks are runtime defenses beyond this skill's user-mode scope (Personal S4). No total-recovery guarantee applies across this toolkit: coverage is tool- and version-dependent (Personal §5).

## Cross-references

[`debug-step-through-running-code`](../debug-step-through-running-code/protocol.md); [`dynamic-instrument-running-code`](../dynamic-instrument-running-code/protocol.md); [`protect-design-obfuscation-and-verify-builds`](../protect-design-obfuscation-and-verify-builds/protocol.md)

## Migrated from SKILL.md (SSS remediation)

Read and follow the protocol SSOT:

[`references/dynamic-neutralize-anti-debug-and-anti-vm-checks/protocol.md`](../../references/dynamic-neutralize-anti-debug-and-anti-vm-checks/protocol.md)

Scope/safety: Authorization gate: only software you own or hold written permission to analyze; dynamic execution only in an isolated, disposable sandbox with no production credentials. Obfuscation raises analysis cost; it is never a security boundary.
