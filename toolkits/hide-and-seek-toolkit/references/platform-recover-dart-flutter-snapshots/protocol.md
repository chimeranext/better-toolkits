# Skill `platform-recover-dart-flutter-snapshots` — protocol SSOT

## Purpose

Recover Dart/Flutter AOT snapshot metadata and object-pool anchors (enum
and type names, constants, Frida templates) from Flutter binaries, and
state honestly what obfuscation removed. Deep protocol from the monolith
§2.4/§4 case (`stealth_enum`, personal sources [S9][S10]) plus the morluto
tool rows (Blutter, r2flutter, reFlutter).

## Authorization gate

Only software you own or hold written permission to analyze; dynamic
hooking only in an authorized lab/sandbox. Obfuscation raises analysis
cost; it is never a security boundary [S4][S5][S9].

## When to use / when not

**Use when:** analyzing an authorized Flutter release binary (recent
Android arm64 `libapp.so` in the source index) and enum/type metadata,
object-pool strings, or runtime anchors are needed to orient native
analysis.

**When not:** expecting source recovery — obfuscated Dart AOT yields
assembly guidance, not source; do not promise total AOT deobfuscation.

## Signals

- **Stock Dart enums leak:** type and variant name strings remain in the
  AOT object pool (visible as `pp.txt` dumps in Blutter) to support
  `.name`/`.toString()`, and values compile to sequential indices (jump
  tables) — both are anchors for Blutter/Ghidra pipelines [S9].
- **`stealth_enum` binaries remove those anchors by design** (see case
  below): opaque integer comparisons, no pool strings, no jump tables.

## Case study — `stealth_enum` (hide side [S9][S10])

Even with `--obfuscate --split-debug-info`, stock Dart enums keep their
name strings in the AOT object pool and sequential-index values. The
`stealth_enum` package (pub.dev 3.0.3, published 2026-12-02) replaces a
private enum with a zero-cost `extension type` over `int`: values become
independent 32-bit hex constants (`CMP W0, #0x18C38206` in ARM64 instead
of a jump table), names and `String` fields can be stored as HMAC-keyed
XOR byte arrays, and the source enum is tree-shaken out of `libapp.so`.
The workspace [S10] backs this with runnable verification
(`scripts/verify_aot_strings.sh`), not only documentation.

### Seek side — what to check, and the honest limits

- Stock-enum binary: search the object pool (`pp.txt` via Blutter) and
  `strings` output for candidate enum/type names, then follow
  cross-references to the checks that consume them [S9].
- `stealth_enum` binary: those anchors are absent by design; branches
  still reveal intent from their destinations, and XOR-encoded
  names/fields ship with their decoder, so a dynamic hook (authorized)
  recovers them — the package's own threat model states this [S9]. With
  a secret `key:`, offline dictionary reversal of the hex values is
  infeasible; with the public default salt it is not [S9].
- Report coverage honestly: which strings/constants were recovered, by
  which tool, at which offset. Support is engine-version and
  snapshot-layout dependent (Blutter/r2flutter/reFlutter) [S1].

## Agent workflow

1. **Authorize and scope; inventory** `libapp.so` + engine hashes and
   versions (support is layout-dependent).
2. **Anchor search:** Blutter pp.txt object-pool dump + strings for
   type/variant names; follow xrefs to consuming comparisons/branches.
3. **Snapshot metadata:** r2flutter (radare2 plugin/CLI) for AOT snapshot
   metadata; reFlutter (engine instrumentation) for method/type info.
4. **Distinguish stock vs stealth:** jump-table + pool names → stock
   anchors apply; opaque `CMP W0, #0x…` immediates + XOR byte arrays →
   `stealth_enum` pattern — do not guess names; recover only via the
   shipped decoder dynamically (authorized) or destination analysis.
5. **Hand off:** feed recovered names/constants as rename-by-evidence
   candidates into `static-decompile-native-binaries`; keep pp.txt and
   metadata exports as evidence files.

## Tool table

| Tool | Description (morluto one-liner) | Agent surface |
| --- | --- | --- |
| Blutter | Flutter AOT analysis tool for recent Android arm64 libapp.so files, producing annotated assembly, object-pool dumps, and Frida templates. | CLI/tool (AOT analysis) |
| r2flutter | radare2 plugin and CLI for recovering Dart AOT snapshot metadata from Flutter binaries; requires radare2 6.2.2+, primarily targets AArch64, and depends on snapshot layout. | CLI plugin (radare2 plugin + CLI) |
| reFlutter | Flutter mobile-analysis framework that instruments matching engine builds and produces method or type information; Android/iOS architecture and engine-version support varies. | framework/tool (engine instrumentation) |

## Evidence to record

- libapp.so/engine hashes + versions; Blutter pp.txt/object-pool dump, r2flutter metadata export, reFlutter output.
- Per-anchor offset/xref evidence; stock-vs-stealth determination basis.
- Coverage statement: strings/constants recovered (tool, offset) vs known-absent by design.

## Limits

- Engine-version and snapshot-layout dependence across all three tools;
  obfuscated Dart AOT yields assembly guidance, not source [S1].
- `stealth_enum` with a secret key: offline reversal infeasible by
  design; with the public default salt: not [S9]. Dynamic decoder
  hooking remains possible against shipped decoders [S9].
- No total AOT deobfuscation promise, ever.

## Cross-references

[`static-decompile-native-binaries`](../static-decompile-native-binaries/protocol.md);
[`debug-step-through-running-code`](../debug-step-through-running-code/protocol.md);
[`dynamic-instrument-running-code`](../dynamic-instrument-running-code/protocol.md);
[`protect-design-obfuscation-and-verify-builds`](../protect-design-obfuscation-and-verify-builds/protocol.md)

## Migrated from SKILL.md (SSS remediation)

Read and follow the protocol SSOT:

[`references/platform-recover-dart-flutter-snapshots/protocol.md`](../../references/platform-recover-dart-flutter-snapshots/protocol.md)

Scope/safety: Authorization gate: only software you own or hold written permission to analyze; dynamic execution only in an isolated, disposable sandbox with no production credentials. Obfuscation raises analysis cost; it is never a security boundary.
