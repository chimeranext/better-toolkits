# Skill `protocol-decode-and-fuzz-message-formats` — protocol SSOT

## Purpose

Decode and fuzz undocumented message formats and protocols (fields, wire types, state) from captures and live services you are authorized to test.

## Authorization gate

Authorization gate: only software you own or hold written permission to analyze; dynamic execution only in an isolated, disposable sandbox with no production credentials. Obfuscation raises analysis cost; it is never a security boundary. Every workflow below assumes that gate (Personal monolith §0).

## When to use / when not

**Use when:** a proprietary/binary protocol must be inferred from traffic or a reconstructed message format must be tested against a live authorized service.

**When not:** boofuzz crash detection needs a process monitor/restart callback (source index) — a silent target is not a passed test. Fuzzing targets requires authorization for that service.

## Agent workflow

1. Authorize and scope (capture owner + live-service owner); inventory capture hashes and endpoint versions.
2. Infer structure: Netzob (Python protocol inference: fields/messages/state from captures; native deps + documented Python env) and Scapy (dissect/construct, read PCAPs, script experiments).
3. Schema-less decode: Protobuf Decoder (web app: field numbers, wire types, possible value interpretations) — interpretations are candidates, not ground truth.
4. Test reconstructions live with boofuzz (describe fields, send mutated messages) plus a monitor/restart callback for crash detection; record seeds/mutations sent.
5. Feed confirmed field semantics back into the capturing skill (platform-intercept-web-and-app-traffic) evidence set.
6. Record the artifact hash (SHA-256), tool name/version, exact command or MCP call, and output files before interpreting results.
7. Separate observed output from inference; mark guessed names, inferred types, and emulator-only behavior as inference.

## Tool table

Tool descriptions are the morluto/awesome-reverse-engineering one-liners (or the Personal-source note where marked); no capability beyond the cited description is claimed. Agent surface prefers CLI/headless/MCP; GUI-only steps are flagged.

| Tool | Description (source one-liner) | Agent surface |
| --- | --- | --- |
| Netzob | Python protocol-inference library for exploring fields, messages, and state models from captures; installation needs native dependencies and the documented Python environment. | library (Python protocol inference) |
| Protobuf Decoder | Web application that decodes Protobuf messages without a schema and shows field numbers, wire types, and possible value interpretations. | web application (no schema needed) |
| boofuzz | Python framework for describing a protocol's message fields and sending mutated messages to a target, useful for testing a reconstructed protocol against a live service; crash detection needs a process monitor or restart callback. | library/framework (Python) |
| Scapy | Python packet framework for dissecting and constructing protocols, reading PCAPs, and scripting network experiments. | library (Python packet framework) |

## Evidence to record

- Artifact path, size, SHA-256 (`sha256sum <artifact>`), file/tool versions, and exact commands or MCP calls.
- Capture hashes, Netzob state/field model exports, Scapy dissect outputs/scripts, boofuzz session+mutation logs, monitor/crash evidence.
- Inferred vs observed separation: guessed names, inferred types, and emulator/model-only behavior are labeled inference, never fact.

## Limits

Inference from captures is partial by construction; Protobuf value interpretations are heuristic; boofuzz without a monitor cannot claim crash absence. No total-recovery guarantee applies across this toolkit: coverage is tool- and version-dependent (Personal §5).

## Cross-references

[`platform-intercept-web-and-app-traffic`](../platform-intercept-web-and-app-traffic/protocol.md); [`parse-byte-structures-with-templates`](../parse-byte-structures-with-templates/protocol.md)

## Migrated from SKILL.md (SSS remediation)

Read and follow the protocol SSOT:

[`references/protocol-decode-and-fuzz-message-formats/protocol.md`](../../references/protocol-decode-and-fuzz-message-formats/protocol.md)

Scope/safety: Authorization gate: only software you own or hold written permission to analyze; dynamic execution only in an isolated, disposable sandbox with no production credentials. Obfuscation raises analysis cost; it is never a security boundary.
