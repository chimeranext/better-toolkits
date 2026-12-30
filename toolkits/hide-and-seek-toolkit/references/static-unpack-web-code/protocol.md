# Skill `static-unpack-web-code` — protocol SSOT

## Purpose

Unpack/deobfuscate web code (JS bundles and WebAssembly modules) into inspectable form.

## Authorization gate

Authorization gate: only software you own or hold written permission to analyze; dynamic execution only in an isolated, disposable sandbox with no production credentials. Obfuscation raises analysis cost; it is never a security boundary. Every workflow below assumes that gate (Personal monolith §0).

## When to use / when not

**Use when:** a JS bundle is minified/bundler-wrapped/obfuscated or a .wasm module needs inspection and you are authorized to analyze it.

**When not:** Do not execute unpacked/untrusted code outside the scoped environment, and do not treat deobfuscated output as original source.

## Agent workflow

1. Authorize and scope; inventory artifact hash (bundle/module file as received).
2. JS: run webcrack to unpack common bundler output and deobfuscate; record before/after sizes and module structure.
3. WebAssembly: use WABT / wasm-tools to inspect, validate, and decompile/transform modules headlessly (CLI).
4. Inspect runtime-only behavior (string decryptors, eval/Function construction) with platform-intercept-web-and-app-traffic instead of guessing statically.
5. Keep original bundle/module untouched; all outputs are derived copies tied to the original hash.
6. Record the artifact hash (SHA-256), tool name/version, exact command or MCP call, and output files before interpreting results.
7. Separate observed output from inference; mark guessed names, inferred types, and emulator-only behavior as inference.

## Tool table

Tool descriptions are the morluto/awesome-reverse-engineering one-liners (or the Personal-source note where marked); no capability beyond the cited description is claimed. Agent surface prefers CLI/headless/MCP; GUI-only steps are flagged.

| Tool | Description (source one-liner) | Agent surface |
| --- | --- | --- |
| webcrack | Deobfuscates JavaScript and unpacks common bundler output to make code easier to inspect. | CLI/tool — verify upstream |
| WABT | WebAssembly utilities for converting, inspecting, validating, and decompiling modules. | CLI utilities |
| wasm-tools | Bytecode Alliance tools for inspecting, validating, and transforming WebAssembly modules, components, and WIT interfaces. | CLI tools |

## Evidence to record

- Artifact path, size, SHA-256 (`sha256sum <artifact>`), file/tool versions, and exact commands or MCP calls.
- Tool + version, unpack/decompile command, before/after file hashes and sizes, recovered module/function list.
- Inferred vs observed separation: guessed names, inferred types, and emulator/model-only behavior are labeled inference, never fact.

## Limits

Coverage is bundler/packers-specific per upstream; wasm decompilation fidelity varies — validate recovered logic against runtime evidence where authorized. No total-recovery guarantee applies across this toolkit: coverage is tool- and version-dependent (Personal §5).

## Cross-references

[`platform-intercept-web-and-app-traffic`](../platform-intercept-web-and-app-traffic/protocol.md); [`platform-decode-javascript-and-hermes-bytecode`](../platform-decode-javascript-and-hermes-bytecode/protocol.md)

## Migrated from SKILL.md (SSS remediation)

Read and follow the protocol SSOT:

[`references/static-unpack-web-code/protocol.md`](../../references/static-unpack-web-code/protocol.md)

Scope/safety: Authorization gate: only software you own or hold written permission to analyze; dynamic execution only in an isolated, disposable sandbox with no production credentials. Obfuscation raises analysis cost; it is never a security boundary.
