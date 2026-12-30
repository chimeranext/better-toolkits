# Skill `domain-extract-game-assets-and-resources` — protocol SSOT

## Purpose

Extract game assets/resources from proprietary containers (Unity, Unreal, Source 2, Godot PCK) and decode game audio, on games you own/are authorized to mod or analyze.

## Authorization gate

Authorization gate: only software you own or hold written permission to analyze; dynamic execution only in an isolated, disposable sandbox with no production credentials. Obfuscation raises analysis cost; it is never a security boundary. Every workflow below assumes that gate (Personal monolith §0).

## When to use / when not

**Use when:** meshes/textures/audio/scripts-as-data must come out of a game build (asset pipeline/modding/interop) rather than be re-created by hand.

**When not:** Title/version/encryption variance is the norm (source index per tool); extraction fidelity varies by resource type. ReversePort is a cross-ref here (orchestrating CLI/MCP on REA), not a separate skill.

## Agent workflow

1. Authorize and scope (game build + version); inventory container hashes (PAK/VPK/bundle/PCK as received).
2. By engine: AssetRipper (Unity; version-dependent support, paid Premium features extra), FModel (Unreal; Windows x64 GUI — flag GUI — title mappings/keys may be needed), UModel (Unreal packages; Windows/Linux exporter; version compatibility varies, site licensing undetermined), Source 2 Viewer (Source 2 resources/VPK; Windows viewer; coverage/fidelity vary), GDRE Tools extraction part (Godot PCK extraction + resource conversion).
3. Audio: vgmstream (library + CLI for proprietary game-audio streams; codec/player dependencies vary) as its own section — decode to standard formats and record codec evidence.
4. ReversePort (cross-ref in games skills): REA-based CLI/MCP for engine detection, Godot PCK/Unity bundle inspection, IL2CPP metadata, build diffs; requires supported Node.js + separate local Ghidra/IDA/Hopper for native decompilation. No own skill in v4.
5. Manifest every extracted asset (source container offset/hash → output path/hash) so fidelity claims are auditable.
6. Record the artifact hash (SHA-256), tool name/version, exact command or MCP call, and output files before interpreting results.
7. Separate observed output from inference; mark guessed names, inferred types, and emulator-only behavior as inference.

## Tool table

Tool descriptions are the morluto/awesome-reverse-engineering one-liners (or the Personal-source note where marked); no capability beyond the cited description is claimed. Agent surface prefers CLI/headless/MCP; GUI-only steps are flagged.

| Tool | Description (source one-liner) | Agent surface |
| --- | --- | --- |
| AssetRipper | Unity asset-analysis and export tool with version-dependent support and additional paid Premium features. | tool (Unity asset export; version-dependent) |
| FModel | Windows x64 GUI for inspecting and extracting Unreal Engine game archives and assets; title-specific mappings, versions, or encryption keys may be needed. | GUI (Windows x64) |
| UModel | Unreal Engine package viewer and asset exporter for Windows and Linux; game/version compatibility varies, and the official site leaves licensing undetermined. | tool/viewer (Windows/Linux exporter) |
| Source 2 Viewer | Parser, decompiler, exporter, and Windows viewer for Valve Source 2 resources and VPK archives; format coverage and export fidelity vary by resource type. | GUI/tool (Windows viewer/exporter) |
| vgmstream | Library and command-line tools for decoding proprietary game-audio streams; supported formats, codec dependencies, and player integrations vary. | library + CLI tools |
| GDRE Tools | Recovers Godot projects from exported games, including PCK extraction, GDScript decompilation, and resource conversion. | tool (PCK extraction + GDScript decompilation) |

## Evidence to record

- Artifact path, size, SHA-256 (`sha256sum <artifact>`), file/tool versions, and exact commands or MCP calls.
- Extractor tool+version, container hashes, extracted-asset manifest with hashes, title/version/mapping/key evidence where required.
- Inferred vs observed separation: guessed names, inferred types, and emulator/model-only behavior are labeled inference, never fact.

## Limits

Per-title mappings, versions, encryption keys (FModel), and format-coverage variance (Source 2 Viewer, vgmstream codecs) gate results; GUI-only steps (FModel) must be recorded as GUI, with exported trees as evidence. UModel licensing undetermined per source index — flag it. No total-recovery guarantee applies across this toolkit: coverage is tool- and version-dependent (Personal §5).

## Cross-references

[`domain-recover-game-code-and-metadata`](../domain-recover-game-code-and-metadata/protocol.md); [`domain-inspect-live-game-memory`](../domain-inspect-live-game-memory/protocol.md)

## Migrated from SKILL.md (SSS remediation)

Read and follow the protocol SSOT:

[`references/domain-extract-game-assets-and-resources/protocol.md`](../../references/domain-extract-game-assets-and-resources/protocol.md)

Scope/safety: Authorization gate: only software you own or hold written permission to analyze; dynamic execution only in an isolated, disposable sandbox with no production credentials. Obfuscation raises analysis cost; it is never a security boundary.
