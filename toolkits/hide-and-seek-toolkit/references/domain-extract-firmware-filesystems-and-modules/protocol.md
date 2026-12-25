# Skill `domain-extract-firmware-filesystems-and-modules` — protocol SSOT

## Purpose

Extract filesystems, modules, and embedded content from firmware images (including nested archives and UEFI volumes).

## Authorization gate

Authorization gate: only software you own or hold written permission to analyze; dynamic execution only in an isolated, disposable sandbox with no production credentials. Obfuscation raises analysis cost; it is never a security boundary. Every workflow below assumes that gate (Personal monolith §0).

## When to use / when not

**Use when:** a firmware image must be opened into files/modules before analysis, on images you own/are authorized to examine.

**When not:** Extraction success is not understanding: extracted files still need identify/emulate/analyze skills. Scanner hits are candidates until validated.

## Agent workflow

1. Authorize and scope; inventory image hash/size; work on extracted copies.
2. Headless-first extraction: Binwalk (identify embedded files + extract), unblob (nested archives/compressed data/filesystem images).
3. UEFI specifically: UEFITool (parse UEFI structures, extract/replace modules) — replacements change the image; hash every derived image.
4. Inventory extracted tree (paths, sizes, hashes, file types via identify-artifact-format-capabilities-and-mitigations) as the handoff manifest.
5. Route questions: run-it → domain-emulate-firmware-with-device-models; audit/repack → domain-analyze-and-repack-firmware-images; chip dumps → domain-flash-and-dump-chip-memory.
6. Record the artifact hash (SHA-256), tool name/version, exact command or MCP call, and output files before interpreting results.
7. Separate observed output from inference; mark guessed names, inferred types, and emulator-only behavior as inference.

## Tool table

Tool descriptions are the morluto/awesome-reverse-engineering one-liners (or the Personal-source note where marked); no capability beyond the cited description is claimed. Agent surface prefers CLI/headless/MCP; GUI-only steps are flagged.

| Tool | Description (source one-liner) | Agent surface |
| --- | --- | --- |
| Binwalk | Identifies embedded files and extracts content from firmware images. | CLI/tool |
| unblob | Extracts nested archives, compressed data, and filesystem images from firmware and other files. | CLI/tool |
| UEFITool | Parses UEFI firmware structures and extracts or replaces modules. | GUI/tool (parses/extracts/replaces modules) |

## Evidence to record

- Artifact path, size, SHA-256 (`sha256sum <artifact>`), file/tool versions, and exact commands or MCP calls.
- Extractor tool+version, command, extracted-tree manifest with hashes, and per-region offset evidence in the source image.
- Inferred vs observed separation: guessed names, inferred types, and emulator/model-only behavior are labeled inference, never fact.

## Limits

Nested/encrypted/compressed layers may resist generic extractors; UEFI module replacement invalidates signatures — record derived-image lineage. No total-recovery guarantee applies across this toolkit: coverage is tool- and version-dependent (Personal §5).

## Cross-references

[`domain-analyze-and-repack-firmware-images`](../domain-analyze-and-repack-firmware-images/protocol.md); [`domain-emulate-firmware-with-device-models`](../domain-emulate-firmware-with-device-models/protocol.md); [`identify-artifact-format-capabilities-and-mitigations`](../identify-artifact-format-capabilities-and-mitigations/protocol.md)

## Migrated from SKILL.md (SSS remediation)

Read and follow the protocol SSOT:

[`references/domain-extract-firmware-filesystems-and-modules/protocol.md`](../../references/domain-extract-firmware-filesystems-and-modules/protocol.md)

Scope/safety: Authorization gate: only software you own or hold written permission to analyze; dynamic execution only in an isolated, disposable sandbox with no production credentials. Obfuscation raises analysis cost; it is never a security boundary.
