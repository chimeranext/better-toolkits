# Skill `platform-decode-javascript-and-hermes-bytecode` — protocol SSOT

## Purpose

Decode JavaScript bytecode formats that are not plain JS text (React Native Hermes bytecode .hbc, V8 Bytenode/Electron .jsc snapshots).

## Authorization gate

Authorization gate: only software you own or hold written permission to analyze; dynamic execution only in an isolated, disposable sandbox with no production credentials. Obfuscation raises analysis cost; it is never a security boundary. Every workflow below assumes that gate (Personal monolith §0).

## When to use / when not

**Use when:** the artifact is Hermes bytecode or a .jsc snapshot from an authorized app/bundle and pseudo-JS/structure recovery is needed.

**When not:** Recovered code needs validation (jscdec source index); hermes-dec semantics are incomplete and HBC 98/99 load with unsupported-version warnings. This skill is bytecode formats — for text bundles use static-unpack-web-code.

## Agent workflow

1. Authorize and scope; inventory bytecode hash and format/version evidence (HBC version, .jsc layout, Node version).
2. Hermes: hermes-dec (parse/disassemble/decompile to register-based pseudo-code, incomplete JS semantics) or Hermit (interactive inspect/disassemble/decompile/structurally patch; HBC 94/95/96/98/99, newer layouts producer-dependent).
3. V8 snapshots: jscdec (pure-JS Ignition decompiler for selected x64 Bytenode/Electron .jsc layouts; Node.js 18+; external runtime execution opt-in).
4. Validate recovered pseudo-code against authorized runtime/device evidence (platform-intercept-web-and-app-traffic / Chrome DevTools) before claiming behavior.
5. Record the artifact hash (SHA-256), tool name/version, exact command or MCP call, and output files before interpreting results.
6. Separate observed output from inference; mark guessed names, inferred types, and emulator-only behavior as inference.

## Tool table

Tool descriptions are the morluto/awesome-reverse-engineering one-liners (or the Personal-source note where marked); no capability beyond the cited description is claimed. Agent surface prefers CLI/headless/MCP; GUI-only steps are flagged.

| Tool | Description (source one-liner) | Agent surface |
| --- | --- | --- |
| hermes-dec | Parses, disassembles, and decompiles React Native Hermes bytecode into register-based pseudo-code with incomplete JavaScript semantics; HBC 98 and 99 load with an unsupported-version warning. | CLI/tool (Hermes disassembly/decompilation) |
| Hermit | Interactive toolkit for inspecting, disassembling, decompiling and structurally patching React Native Hermes bytecode; supports HBC 94, 95, 96, 98 and 99, with newer-layout compatibility depending on the producer version. | interactive toolkit (inspect/patch Hermes bytecode) |
| jscdec | Pure-JS V8 Ignition decompiler for selected x64 Bytenode/Electron `.jsc` snapshot layouts; requires Node.js 18+, recovered code needs validation, and external runtime execution is opt-in. | tool (pure-JS V8 .jsc decompiler, Node.js 18+) |

## Evidence to record

- Artifact path, size, SHA-256 (`sha256sum <artifact>`), file/tool versions, and exact commands or MCP calls.
- Decoder tool + version, format-version evidence, pseudo-code/disassembly outputs, and runtime validation notes per finding.
- Inferred vs observed separation: guessed names, inferred types, and emulator/model-only behavior are labeled inference, never fact.

## Limits

Version/layout ceilings are explicit (hermes-dec HBC 98/99 warnings; Hermit producer-dependent newer layouts; jscdec selected x64 layouts only). No total-recovery guarantee applies across this toolkit: coverage is tool- and version-dependent (Personal §5).

## Cross-references

[`static-unpack-web-code`](../static-unpack-web-code/protocol.md); [`platform-intercept-web-and-app-traffic`](../platform-intercept-web-and-app-traffic/protocol.md); [`platform-unpack-and-decompile-python-applications`](../platform-unpack-and-decompile-python-applications/protocol.md)

## Migrated from SKILL.md (SSS remediation)

Read and follow the protocol SSOT:

[`references/platform-decode-javascript-and-hermes-bytecode/protocol.md`](../../references/platform-decode-javascript-and-hermes-bytecode/protocol.md)

Scope/safety: Authorization gate: only software you own or hold written permission to analyze; dynamic execution only in an isolated, disposable sandbox with no production credentials. Obfuscation raises analysis cost; it is never a security boundary.
