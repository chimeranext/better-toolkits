# Skill `parse-byte-structures-with-templates` — protocol SSOT

## Purpose

Parse byte structures with templates/schemas (offsets, fields, nested formats) instead of eyeballing hex.

## Authorization gate

Authorization gate: only software you own or hold written permission to analyze; dynamic execution only in an isolated, disposable sandbox with no production credentials. Obfuscation raises analysis cost; it is never a security boundary. Every workflow below assumes that gate (Personal monolith §0).

## When to use / when not

**Use when:** a file/firmware/protocol blob has an unknown or documented layout, when you need a reusable parser/schema, or when validating field boundaries before decompilation.

**When not:** Do not use a hex/GUI template as proof of semantics: a template describes layout, not meaning; validate parsed fields against the producing code or a second parser.

## Agent workflow

1. Authorize and scope; inventory artifact hash and size; work on a copy, never the hashed original.
2. Choose the surface by automation need: library/codegen (Construct, Kaitai Struct, pyelftools) for headless/repeatable parses; GUI/web editors (ImHex, 010 Editor, Hex Fiend, Struct Smith, Hex Harbinger) for interactive exploration — flag GUI-only steps honestly.
3. Write or select a template/schema for the outermost container first (header, section table), parse, then drill into nested/embedded regions.
4. Cross-check one region with a second tool or a known sample value (magic, length, checksum mentioned in the source index) before trusting offsets.
5. Export the schema/template and parse output as evidence; record input size limits where the source states them (e.g. Struct Smith 64 MiB, VS Code viewer remote cap).
6. Record the artifact hash (SHA-256), tool name/version, exact command or MCP call, and output files before interpreting results.
7. Separate observed output from inference; mark guessed names, inferred types, and emulator-only behavior as inference.

## Tool table

Tool descriptions are the morluto/awesome-reverse-engineering one-liners (or the Personal-source note where marked); no capability beyond the cited description is claimed. Agent surface prefers CLI/headless/MCP; GUI-only steps are flagged.

| Tool | Description (source one-liner) | Agent surface |
| --- | --- | --- |
| 010 Editor | Hex editor with binary templates for inspecting structured files. Commercial. | GUI (commercial hex editor) |
| Construct | Declarative Python library for parsing and building binary formats with composable schemas and validation. | library (Python) |
| CyberChef | Browser-based workbench for decoding, decompressing, and transforming data with exportable recipes. | web application (browser) |
| Hex Fiend | macOS hex editor for inspecting and editing large binary files, with binary templates and an embeddable framework. | GUI (macOS hex editor) |
| Hex Harbinger | Browser hex editor that overlays structure templates for PE, ELF, Mach-O and ZIP files and highlights the parsed fields; alpha. | web application (browser, alpha) |
| Hex Viewer for VS Code | Binary viewer and editor with paged file reads, wildcard byte search, a data inspector, and byte insertion and deletion; remote files default to a 256 MiB cap, and custom C and Kaitai Struct templates require the paid Pro tier. | GUI extension (VS Code) |
| ImHex | Hex editor with a pattern language for describing and exploring binary structures. | GUI (hex editor) |
| Kaitai Struct | Describes binary formats declaratively and generates parsers in multiple languages. | library / code generator (declarative schemas) |
| pyelftools | Python library for parsing ELF, DWARF, and related structures from code; the 0.33 bounded example checks that a 20-byte prefix of one hand-built ELF64 raises ELFError. | library (Python) |
| Resource Cracker | Free Windows resource viewer and editor for PE32/PE32+, NE16, MUI and RC/RES files, with visual editors and batch commands; requires .NET Framework 4.8, and editing .NET modules is limited to Win32 resources. | GUI (Windows resource viewer/editor) |
| Struct Smith | Browser editor for Spec binary-format schemas, with a live parse tree, byte highlighting and diagnostics; alpha, with a 64 MiB input limit. | web application (browser, alpha) |

## Evidence to record

- Artifact path, size, SHA-256 (`sha256sum <artifact>`), file/tool versions, and exact commands or MCP calls.
- Schema/template file, parsed field tree with offsets, artifact hash, parser tool+version, and any limit hit.
- Inferred vs observed separation: guessed names, inferred types, and emulator/model-only behavior are labeled inference, never fact.

## Limits

Browser/alpha editors (Hex Harbinger, Struct Smith) and VS Code template tiers have stated limits; malformed/truncated inputs may raise parse errors by design (pyelftools bounded example). No total-recovery guarantee applies across this toolkit: coverage is tool- and version-dependent (Personal §5).

## Cross-references

[`identify-artifact-format-capabilities-and-mitigations`](../identify-artifact-format-capabilities-and-mitigations/protocol.md); [`domain-extract-firmware-filesystems-and-modules`](../domain-extract-firmware-filesystems-and-modules/protocol.md)

## Migrated from SKILL.md (SSS remediation)

Read and follow the protocol SSOT:

[`references/parse-byte-structures-with-templates/protocol.md`](../../references/parse-byte-structures-with-templates/protocol.md)

Scope/safety: Authorization gate: only software you own or hold written permission to analyze; dynamic execution only in an isolated, disposable sandbox with no production credentials. Obfuscation raises analysis cost; it is never a security boundary.
