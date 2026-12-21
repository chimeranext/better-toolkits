# Skill `domain-analyze-and-repack-firmware-images` — protocol SSOT

## Purpose

Analyze, compare, modify, and repack firmware images as engineered artifacts (unpack → analyze → rebuild with lineage).

## Authorization gate

Authorization gate: only software you own or hold written permission to analyze; dynamic execution only in an isolated, disposable sandbox with no production credentials. Obfuscation raises analysis cost; it is never a security boundary. Every workflow below assumes that gate (Personal monolith §0).

## When to use / when not

**Use when:** a firmware image needs security analysis, cross-version comparison, or a modified-but-reproducible repack for authorized testing.

**When not:** Repacked images are new artifacts: re-hash, re-sign considerations, and never deploy modified firmware to devices you do not own/manage.

## Agent workflow

1. Authorize and scope; inventory source image hash; keep an untouched source copy and a lineage log for every derived image.
2. Extract first (domain-extract-firmware-filesystems-and-modules), then analyze: OFRAK (unpack/analyze/modify/repack framework), FACT (Linux extraction/analysis/comparison platform — Docker route unmaintained, native installer has distro/Python requirements), EMBA (extract + static/emulation checks + reports/SBOM).
3. For queryable analysis at scale: ripcord (Ghidra-based pipeline → Parquet for DuckDB; Ghidra 11.2+ with PyGhidra, Python 3.11+, optional simulation).
4. Modify/repack on copies (OFRAK/UEFITool paths); record every changed region by offset and re-run identification on the derived image before claiming equivalence.
5. Record the artifact hash (SHA-256), tool name/version, exact command or MCP call, and output files before interpreting results.
6. Separate observed output from inference; mark guessed names, inferred types, and emulator-only behavior as inference.

## Tool table

Tool descriptions are the morluto/awesome-reverse-engineering one-liners (or the Personal-source note where marked); no capability beyond the cited description is claimed. Agent surface prefers CLI/headless/MCP; GUI-only steps are flagged.

| Tool | Description (source one-liner) | Agent surface |
| --- | --- | --- |
| OFRAK | Framework for unpacking, analyzing, modifying, and repacking binary artifacts. | framework (unpack/analyze/modify/repack) |
| FACT | Linux firmware extraction, analysis, and comparison platform; the native installer has specific distribution and Python requirements, while the separate Docker route is unmaintained. | platform (Linux; Docker route unmaintained) |
| EMBA | Firmware security analyzer that extracts images, runs static and emulation-based checks, and produces reports and SBOMs. | tool (extraction, checks, reports/SBOM) |
| ripcord | Ghidra-based firmware-analysis pipeline producing queryable Parquet tables for DuckDB; requires Ghidra 11.2+ with PyGhidra and Python 3.11+, with optional simulation tooling. | pipeline (Ghidra-based, Parquet for DuckDB) |

## Evidence to record

- Artifact path, size, SHA-256 (`sha256sum <artifact>`), file/tool versions, and exact commands or MCP calls.
- Analysis reports/SBOM (EMBA), FACT comparison output, ripcord Parquet tables, OFRAK modification log, and source→derived hash lineage.
- Inferred vs observed separation: guessed names, inferred types, and emulator/model-only behavior are labeled inference, never fact.

## Limits

FACT Docker route unmaintained; ripcord Ghidra/Python floors; repack fidelity varies by format — derived-image claims need re-identification evidence. No total-recovery guarantee applies across this toolkit: coverage is tool- and version-dependent (Personal §5).

## Cross-references

[`domain-extract-firmware-filesystems-and-modules`](../domain-extract-firmware-filesystems-and-modules/protocol.md); [`domain-emulate-firmware-with-device-models`](../domain-emulate-firmware-with-device-models/protocol.md)

## Migrated from SKILL.md (SSS remediation)

Read and follow the protocol SSOT:

[`references/domain-analyze-and-repack-firmware-images/protocol.md`](../../references/domain-analyze-and-repack-firmware-images/protocol.md)

Scope/safety: Authorization gate: only software you own or hold written permission to analyze; dynamic execution only in an isolated, disposable sandbox with no production credentials. Obfuscation raises analysis cost; it is never a security boundary.
