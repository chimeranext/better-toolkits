# Skill `identify-artifact-format-capabilities-and-mitigations` — protocol SSOT

## Purpose

Identify what an artifact is (format, compiler/packer, capabilities, hardening mitigations, embedded strings) before any deeper analysis.

## Authorization gate

Authorization gate: only software you own or hold written permission to analyze; dynamic execution only in an isolated, disposable sandbox with no production credentials. Obfuscation raises analysis cost; it is never a security boundary. Every workflow below assumes that gate (Personal monolith §0).

## When to use / when not

**Use when:** triaging an unknown file or executable you are authorized to analyze, when a decompiler fails, or when you need PE/ELF/Mach-O properties (mitigations, capabilities, obfuscated strings) as a first pass.

**When not:** Do not use as a vulnerability verdict (mitigation flags are not one, per checksec in the source index) and do not skip this step straight into decompilation of an unidentified artifact.

## Agent workflow

1. Authorize and scope (§0 of protect-design-obfuscation-and-verify-builds): static-first by default; dynamic runs only in an isolated disposable environment.
2. Inventory: path, size, SHA-256 (`sha256sum <artifact>`), file type; every later claim cites this hash plus an offset, symbol, or command.
3. Run format identification first (Detect It Easy / LIEF / pefile / PE-bear per format), then capability rules (capa) and hardening checks (checksec for ELF) headlessly where available.
4. Recover strings with FLOSS for stack-built/obfuscated strings that plain strings misses; note decryptor stubs and their inputs instead of guessing plaintext.
5. For Electron archives / JS bundles, run hexvero triage (IPC channels, preload bridges, window settings) and record its pattern-based misses honestly.
6. Hand off: route to the platform/native skill for the identified format; keep this triage output as the evidence baseline.
7. Record the artifact hash (SHA-256), tool name/version, exact command or MCP call, and output files before interpreting results.
8. Separate observed output from inference; mark guessed names, inferred types, and emulator-only behavior as inference.

## Tool table

Tool descriptions are the morluto/awesome-reverse-engineering one-liners (or the Personal-source note where marked); no capability beyond the cited description is claimed. Agent surface prefers CLI/headless/MCP; GUI-only steps are flagged.

| Tool | Description (source one-liner) | Agent surface |
| --- | --- | --- |
| capa | Identifies capabilities in executable files using rules over static or dynamic analysis results. | CLI (headless) |
| checksec | Checks ELF security properties such as PIE, RELRO, stack canaries, and non-executable stacks; mitigation flags are not a vulnerability verdict. | CLI |
| Detect It Easy | Identifies executable formats, compilers, packers, and other file characteristics. | application — verify GUI/CLI surface upstream |
| FLOSS | Recovers obfuscated strings, including strings constructed on the stack. | CLI (headless) |
| hexvero | Statically triages Electron archives and JavaScript bundles for IPC channels, preload bridges, and window settings, plus ELF/Mach-O/PE imports and hardening; its CLI, MCP server, and local web UI require Node.js 22.12+, and pattern-based JavaScript analysis can miss indirect code. | CLI + MCP server + local web UI |
| LIEF | Parses and modifies executable formats such as PE, ELF, and Mach-O from code; the 0.16.6 bounded example shows that a truncated ELF can return a partial binary object. | library (PE/ELF/Mach-O parse/modify) |
| Malcat | Hex editor and disassembler for triaging unknown files, with 50+ format parsers, embedded-file extraction, YARA scanning, and Python scripting. Commercial, with a free Lite edition for non-professional use. | GUI (hex editor/disassembler; commercial, free Lite) |
| PE-bear | Graphical PE viewer and editor for a quick first look at headers, sections, imports, and resources, including malformed files. | GUI (graphical PE viewer/editor) |
| pefile | Python library for reading and editing PE headers, sections, imports, and resources, including malformed files; the bounded 2024.8.26 example checks one hand-built PE32 image and rejects its 40-byte prefix with PEFormatError. | library (Python) |
| pestudio | Flags suspicious imports, strings, resources, and other indicators in Windows executables for initial assessment. Commercial, with a free basic edition for private use. | GUI application (commercial, free basic edition) |
| FLOSS (cross-ref) | See also static-recover-control-flow triage context in the old monolith §2.1/§3 step 4 (Personal source S1 routing). | CLI (headless) |

## Evidence to record

- Artifact path, size, SHA-256 (`sha256sum <artifact>`), file/tool versions, and exact commands or MCP calls.
- Triage outputs per tool (format/compilers/packers, capability hits, mitigation flags, recovered strings), each tied to artifact hash and command.
- Inferred vs observed separation: guessed names, inferred types, and emulator/model-only behavior are labeled inference, never fact.

## Limits

Pattern-based JS analysis (hexvero) can miss indirect code; mitigation flags are not a vulnerability verdict; truncated/malformed headers may yield partial objects or errors (LIEF/pefile bounded examples in the source index). No total-recovery guarantee applies across this toolkit: coverage is tool- and version-dependent (Personal §5).

## Cross-references

[`parse-byte-structures-with-templates`](../parse-byte-structures-with-templates/protocol.md); [`static-decompile-native-binaries`](../static-decompile-native-binaries/protocol.md); [`protect-design-obfuscation-and-verify-builds`](../protect-design-obfuscation-and-verify-builds/protocol.md)

## Migrated from SKILL.md (SSS remediation)

Read and follow the protocol SSOT:

[`references/identify-artifact-format-capabilities-and-mitigations/protocol.md`](../../references/identify-artifact-format-capabilities-and-mitigations/protocol.md)

Scope/safety: Authorization gate: only software you own or hold written permission to analyze; dynamic execution only in an isolated, disposable sandbox with no production credentials. Obfuscation raises analysis cost; it is never a security boundary.
