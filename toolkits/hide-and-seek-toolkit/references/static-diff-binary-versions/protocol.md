# Skill `static-diff-binary-versions` — protocol SSOT

## Purpose

Diff two builds of a binary and transfer analysis between versions (similar functions, patch changes).

## Authorization gate

Authorization gate: only software you own or hold written permission to analyze; dynamic execution only in an isolated, disposable sandbox with no production credentials. Obfuscation raises analysis cost; it is never a security boundary. Every workflow below assumes that gate (Personal monolith §0).

## When to use / when not

**Use when:** comparing builds, auditing a patch, or transferring names/comments from a analyzed build to a new one you are authorized to analyze.

**When not:** Do not diff unrelated binaries and call it a patch analysis; matching needs compatible exports/versions per tool (see Limits).

## Agent workflow

1. Authorize and scope both artifacts; inventory both hashes; identify formats first.
2. Pick by surface: ghidriff (Ghidra CLI, JSON/Markdown/HTML reports) or Binlex (CLI/bindings) for headless-first work; BinDiff (BinExport exporters for IDA/Ghidra/Binary Ninja) and Diaphora (IDA plugin) where those hosts are already licensed/present — flag Diaphora/BinDiff host dependence honestly.
3. Export both builds with the documented exporter/headless mode, run the diff, and record exporter + tool versions.
4. Review changed/similar functions at address level; transfer names only with per-function evidence, never wholesale.
5. Record the artifact hash (SHA-256), tool name/version, exact command or MCP call, and output files before interpreting results.
6. Separate observed output from inference; mark guessed names, inferred types, and emulator-only behavior as inference.

## Tool table

Tool descriptions are the morluto/awesome-reverse-engineering one-liners (or the Personal-source note where marked); no capability beyond the cited description is claimed. Agent surface prefers CLI/headless/MCP; GUI-only steps are flagged.

| Tool | Description (source one-liner) | Agent surface |
| --- | --- | --- |
| BinDiff | Compares disassembled binaries to identify similar functions and changes between builds; inputs come from the BinExport exporters for IDA Pro, Ghidra, and Binary Ninja; the current IDA plugin source requires IDA Pro 9.4+, while the 2024 release documents IDA SDK 8.0+ for building that plugin. | tool via BinExport exporters (IDA/Ghidra/Binary Ninja) |
| Binlex | Binary-feature analysis framework with CLI and language bindings for similarity and corpus investigation; build and plugin dependencies vary by interface. | CLI + language bindings |
| Diaphora | Binary diffing plugin for comparing functions and transferring analysis in IDA. | GUI plugin (IDA plugin) |
| ghidriff | Ghidra-based command-line binary diffing engine with JSON, Markdown, and optional HTML reports; requires compatible Ghidra, PyGhidra, and JDK versions. | CLI (JSON/Markdown/HTML reports) |

## Evidence to record

- Artifact path, size, SHA-256 (`sha256sum <artifact>`), file/tool versions, and exact commands or MCP calls.
- Both artifact hashes, exporter/tool versions, diff report files, and per-function match evidence (addresses, similarity basis).
- Inferred vs observed separation: guessed names, inferred types, and emulator/model-only behavior are labeled inference, never fact.

## Limits

BinDiff current IDA plugin source requires IDA Pro 9.4+ (2024 release documents IDA SDK 8.0+ for building it); ghidriff needs compatible Ghidra/PyGhidra/JDK; Binlex build/plugin dependencies vary by interface. No total-recovery guarantee applies across this toolkit: coverage is tool- and version-dependent (Personal §5).

## Cross-references

[`static-decompile-native-binaries`](../static-decompile-native-binaries/protocol.md)

## Migrated from SKILL.md (SSS remediation)

Read and follow the protocol SSOT:

[`references/static-diff-binary-versions/protocol.md`](../../references/static-diff-binary-versions/protocol.md)

Scope/safety: Authorization gate: only software you own or hold written permission to analyze; dynamic execution only in an isolated, disposable sandbox with no production credentials. Obfuscation raises analysis cost; it is never a security boundary.
