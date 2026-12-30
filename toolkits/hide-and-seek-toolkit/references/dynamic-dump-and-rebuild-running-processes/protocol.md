# Skill `dynamic-dump-and-rebuild-running-processes` — protocol SSOT

## Purpose

Dump a running (possibly packed/obfuscated) process and rebuild its import table so the dumped image can be analyzed like a normal PE.

## Authorization gate

Authorization gate: only software you own or hold written permission to analyze; dynamic execution only in an isolated, disposable sandbox with no production credentials. Obfuscation raises analysis cost; it is never a security boundary. Every workflow below assumes that gate (Personal monolith §0).

## When to use / when not

**Use when:** code only exists in memory (packed payload unpacked at runtime, injected/modified modules) on an authorized Windows lab target.

**When not:** Dumps are derived artifacts: keep the original process/hash context, and treat every dumped string/URL as untrusted. Findings require manual investigation (source index).

## Agent workflow

1. Authorize and scope; Windows lab/sandbox only; record target process, modules, and hashes before scanning.
2. Scan running processes with PE-sieve (injected/modified code, hollowed modules, hooks, shellcode) and/or HollowsHunter across processes; save dumps + scan reports.
3. Rebuild imports for dumped PEs with Scylla; note upstream documents older Windows versions — check current-host compatibility before relying on it.
4. Verify the rebuilt image in identify-artifact-format-capabilities-and-mitigations + static-decompile-native-binaries before claiming recovered logic.
5. Record the artifact hash (SHA-256), tool name/version, exact command or MCP call, and output files before interpreting results.
6. Separate observed output from inference; mark guessed names, inferred types, and emulator-only behavior as inference.

## Tool table

Tool descriptions are the morluto/awesome-reverse-engineering one-liners (or the Personal-source note where marked); no capability beyond the cited description is claimed. Agent surface prefers CLI/headless/MCP; GUI-only steps are flagged.

| Tool | Description (source one-liner) | Agent surface |
| --- | --- | --- |
| PE-sieve | Scans a running process for injected or modified code, such as hollowed modules, hooks, and shellcode, and dumps what it finds. | CLI/tool (Windows process scanner/dumper) |
| Scylla | Windows x86/x64 import-table reconstruction tool for dumped PE files; upstream documents older Windows versions, so current-host compatibility needs checking. | GUI/tool (Windows import reconstruction) |
| HollowsHunter | Windows process scanner using PE-sieve to find and dump injected or modified code across running processes; findings require manual investigation. | CLI/tool (Windows process scanner using PE-sieve) |

## Evidence to record

- Artifact path, size, SHA-256 (`sha256sum <artifact>`), file/tool versions, and exact commands or MCP calls.
- PE-sieve/HollowsHunter scan reports, dump file hashes, Scylla rebuild log (IAT entries recovered), and target process/module inventory.
- Inferred vs observed separation: guessed names, inferred types, and emulator/model-only behavior are labeled inference, never fact.

## Limits

Windows x86/x64 scope per source index; Scylla upstream documents older Windows versions; a dump proves in-memory state at capture time, not original source or names. No total-recovery guarantee applies across this toolkit: coverage is tool- and version-dependent (Personal §5).

## Cross-references

[`dynamic-instrument-running-code`](../dynamic-instrument-running-code/protocol.md); [`static-decompile-native-binaries`](../static-decompile-native-binaries/protocol.md); [`identify-artifact-format-capabilities-and-mitigations`](../identify-artifact-format-capabilities-and-mitigations/protocol.md)

## Migrated from SKILL.md (SSS remediation)

Read and follow the protocol SSOT:

[`references/dynamic-dump-and-rebuild-running-processes/protocol.md`](../../references/dynamic-dump-and-rebuild-running-processes/protocol.md)

Scope/safety: Authorization gate: only software you own or hold written permission to analyze; dynamic execution only in an isolated, disposable sandbox with no production credentials. Obfuscation raises analysis cost; it is never a security boundary.
