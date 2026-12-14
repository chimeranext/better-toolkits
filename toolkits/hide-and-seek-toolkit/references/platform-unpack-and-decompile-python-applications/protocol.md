# Skill `platform-unpack-and-decompile-python-applications` — protocol SSOT

## Purpose

Unpack and decompile Python applications (PyInstaller archives, .pyc bytecode, PyArmor-protected scripts) from authorized artifacts.

## Authorization gate

Authorization gate: only software you own or hold written permission to analyze; dynamic execution only in an isolated, disposable sandbox with no production credentials. Obfuscation raises analysis cost; it is never a security boundary. Every workflow below assumes that gate (Personal monolith §0).

## When to use / when not

**Use when:** the target is a PyInstaller executable, .pyc collection, or PyArmor script you own/are authorized to unpack and read.

**When not:** Extraction is not decompilation (pyinstxtractor states this in the source index); recent-Python decompilation can be incomplete and PyLingual model output needs review. pyarmor-dump executes the target with its original runtime — sandbox only.

## Agent workflow

1. Authorize and scope; inventory artifact hash; for pyarmor-dump, isolated sandbox with matching CPython ABI/runtime only.
2. PyInstaller: extract contents with pyinstxtractor (bytecode needed for decompilation; -ng fork uses xdis so host Python need not match build version, and supports archive decryption when the embedded key can be recovered). Neither extracts nor decompiles by itself — continue below.
3. Bytecode reading: xdis (cross-version disassembly without matching host interpreter; GPL; unknown magic rejected) first, then pycdc (disassemble/decompile .pyc; recent versions can be incomplete) or PyLingual (model-assisted CPython 3.6+; recompiles output and flags mismatched code objects; needs Python 3.12+ and downloads large per-version models).
4. PyArmor (--obf-code 0): pyarmor-dump runtime .pyc extraction — it reports armored output without unpacking it (source index); treat extracted .pyc as runtime-derived evidence.
5. Validate decompiled output by recompilation/behavior checks where authorized; flag model-assisted guesses as inference.
6. Record the artifact hash (SHA-256), tool name/version, exact command or MCP call, and output files before interpreting results.
7. Separate observed output from inference; mark guessed names, inferred types, and emulator-only behavior as inference.

## Tool table

Tool descriptions are the morluto/awesome-reverse-engineering one-liners (or the Personal-source note where marked); no capability beyond the cited description is claimed. Agent surface prefers CLI/headless/MCP; GUI-only steps are flagged.

| Tool | Description (source one-liner) | Agent surface |
| --- | --- | --- |
| pycdc | Disassembles and decompiles Python bytecode from `.pyc` files; decompilation of recent Python versions can be incomplete. | CLI/tool (.pyc disassembly/decompilation) |
| PyLingual | Model-assisted CPython 3.6+ bytecode decompiler that recompiles its output and flags mismatched code objects for manual review; requires Python 3.12+ to run and downloads large per-version models. | tool (model-assisted; Python 3.12+, downloads models) |
| pyinstxtractor | Extracts the contents of PyInstaller executables, including the bytecode needed for decompilation; the pyinstxtractor-ng fork uses xdis so the host Python need not match the build version and supports PyInstaller archive decryption when the embedded key can be recovered, but neither tool decompiles bytecode. | CLI script (extraction only; -ng fork uses xdis) |
| pyarmor-dump | Experimental runtime `.pyc` extractor for PyArmor `--obf-code 0` scripts; executes targets using their original runtime and matching CPython ABI, and reports armored output without unpacking it. | tool (experimental runtime extractor) |
| xdis | Cross-version Python bytecode disassembler for inspecting .pyc files without matching the host interpreter; GPL, and an unknown magic number is rejected. | library/CLI (cross-version disassembler, GPL) |

## Evidence to record

- Artifact path, size, SHA-256 (`sha256sum <artifact>`), file/tool versions, and exact commands or MCP calls.
- Extractor + decompiler versions, extracted file tree hashes, xdis/pycdc/PyLingual outputs, mismatch flags (PyLingual), and validation results.
- Inferred vs observed separation: guessed names, inferred types, and emulator/model-only behavior are labeled inference, never fact.

## Limits

Recent Python versions decompile incompletely (pycdc); PyLingual needs large model downloads (Python 3.12+ host); pyarmor-dump is experimental and executes targets; xdis rejects unknown magic numbers. No total-recovery guarantee applies across this toolkit: coverage is tool- and version-dependent (Personal §5).

## Cross-references

[`platform-decode-javascript-and-hermes-bytecode`](../platform-decode-javascript-and-hermes-bytecode/protocol.md); [`static-decompile-native-binaries`](../static-decompile-native-binaries/protocol.md)

## Migrated from SKILL.md (SSS remediation)

Read and follow the protocol SSOT:

[`references/platform-unpack-and-decompile-python-applications/protocol.md`](../../references/platform-unpack-and-decompile-python-applications/protocol.md)

Scope/safety: Authorization gate: only software you own or hold written permission to analyze; dynamic execution only in an isolated, disposable sandbox with no production credentials. Obfuscation raises analysis cost; it is never a security boundary.
