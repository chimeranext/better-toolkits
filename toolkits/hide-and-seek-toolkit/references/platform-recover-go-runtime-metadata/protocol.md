# Skill `platform-recover-go-runtime-metadata` — protocol SSOT

## Purpose

Recover Go runtime metadata (function names, types, packages, build info) from Go binaries, including stripped ones.

## Authorization gate

Authorization gate: only software you own or hold written permission to analyze; dynamic execution only in an isolated, disposable sandbox with no production credentials. Obfuscation raises analysis cost; it is never a security boundary. Every workflow below assumes that gate (Personal monolith §0).

## When to use / when not

**Use when:** a Go binary (stripped or not) must be oriented before native decompilation, and symbol/type recovery changes the plan.

**When not:** Recovered metadata is not recovered source; Go-version/parser compatibility decides coverage (source index). Re-run version checks per target.

## Agent workflow

1. Authorize and scope; inventory binary hash; record target Go version evidence where the tools expose it.
2. Run GoReSym (function names, types, build metadata, including stripped) headlessly first; use Redress (compiler metadata, packages, types, symbols from stripped executables) as cross-check — selected release + GoRE parser decide compatibility.
3. Import recovered names into static-decompile-native-binaries as rename-by-evidence candidates; cite recover-tool output per name.
4. Disagreements between tools are findings: record both, prefer neither without an address-level check.
5. Record the artifact hash (SHA-256), tool name/version, exact command or MCP call, and output files before interpreting results.
6. Separate observed output from inference; mark guessed names, inferred types, and emulator-only behavior as inference.

## Tool table

Tool descriptions are the morluto/awesome-reverse-engineering one-liners (or the Personal-source note where marked); no capability beyond the cited description is claimed. Agent surface prefers CLI/headless/MCP; GUI-only steps are flagged.

| Tool | Description (source one-liner) | Agent surface |
| --- | --- | --- |
| GoReSym | Recovers function names, types, and build metadata from Go binaries, including stripped ones. | CLI/tool |
| Redress | Recovers compiler metadata, packages, types, and symbols from stripped Go executables; target Go-version compatibility depends on the selected release and GoRE parser. | CLI/tool |

## Evidence to record

- Artifact path, size, SHA-256 (`sha256sum <artifact>`), file/tool versions, and exact commands or MCP calls.
- GoReSym/Redress outputs (tool+selected release), target hash, recovered symbol/type lists, and per-name import evidence into decompiler DB.
- Inferred vs observed separation: guessed names, inferred types, and emulator/model-only behavior are labeled inference, never fact.

## Limits

Target Go-version compatibility depends on selected release/parser (Redress); stripped-binary recovery is necessarily partial. No total-recovery guarantee applies across this toolkit: coverage is tool- and version-dependent (Personal §5).

## Cross-references

[`static-decompile-native-binaries`](../static-decompile-native-binaries/protocol.md); [`identify-artifact-format-capabilities-and-mitigations`](../identify-artifact-format-capabilities-and-mitigations/protocol.md)

## Migrated from SKILL.md (SSS remediation)

Read and follow the protocol SSOT:

[`references/platform-recover-go-runtime-metadata/protocol.md`](../../references/platform-recover-go-runtime-metadata/protocol.md)

Scope/safety: Authorization gate: only software you own or hold written permission to analyze; dynamic execution only in an isolated, disposable sandbox with no production credentials. Obfuscation raises analysis cost; it is never a security boundary.
