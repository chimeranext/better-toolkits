# Skill `platform-intercept-web-and-app-traffic` — protocol SSOT

## Purpose

Intercept and inspect web/app traffic (HTTP/WebSocket/TLS/plaintext) and browser runtime state on authorized targets.

## Authorization gate

Authorization gate: only software you own or hold written permission to analyze; dynamic execution only in an isolated, disposable sandbox with no production credentials. Obfuscation raises analysis cost; it is never a security boundary. Every workflow below assumes that gate (Personal monolith §0).

## When to use / when not

**Use when:** protocol behavior, API shapes, or decrypted traffic must be observed between an authorized client and server/browser.

**When not:** Interception needs a configured trust path (proxy CA, Frida instrumentation, device setup) and authorization for both endpoints; friTap coverage varies by platform/TLS library.

## Agent workflow

1. Authorize and scope both endpoints; record target app/browser versions and interception prerequisites.
2. Pick surface: Burp Suite (GUI, commercial + Community) or HTTP Toolkit (GUI, commercial/free) for interactive HTTP(S); mitmproxy (CLI/interactive + Python scripts) headless-first; Wireshark for capture/dissector-level PCAP work; Chrome DevTools (browser GUI; Chrome DevTools MCP access ref) for JS/network/runtime inspection.
3. TLS plaintext from instrumented apps: friTap (Frida-based; Python 3.10+, compatible Frida + instrumentable target) — record platform/TLS-library coverage.
4. Save captures with endpoint, time, and cert/proxy configuration; treat captured secrets as compromised-if-real secrets (rotate if yours).
5. Hand raw message-format questions to protocol-decode-and-fuzz-message-formats; hand bundle-code questions to static-unpack-web-code.
6. Record the artifact hash (SHA-256), tool name/version, exact command or MCP call, and output files before interpreting results.
7. Separate observed output from inference; mark guessed names, inferred types, and emulator-only behavior as inference.

## Tool table

Tool descriptions are the morluto/awesome-reverse-engineering one-liners (or the Personal-source note where marked); no capability beyond the cited description is claimed. Agent surface prefers CLI/headless/MCP; GUI-only steps are flagged.

| Tool | Description (source one-liner) | Agent surface |
| --- | --- | --- |
| Burp Suite | Intercepting proxy and toolkit for inspecting, replaying, and modifying HTTP and WebSocket traffic. Commercial, with a free Community Edition. | GUI (commercial, free Community Edition) |
| mitmproxy | Intercepts, inspects, and modifies HTTP traffic with interactive tools and Python scripts. | CLI/interactive (Python scripts) |
| HTTP Toolkit | Intercepts and inspects HTTP(S) traffic from browsers, desktop applications, Android devices, and containers with automated interception setup. Commercial, with a free open-source edition. | GUI (commercial, free open-source edition) |
| Chrome DevTools | Browser tools for stepping through JavaScript, inspecting network requests, and examining runtime state. | GUI (browser tools) |
| Wireshark | Captures and dissects network traffic for protocol investigation. | GUI/CLI (capture/dissector) |
| friTap | Captures TLS key material and plaintext from applications through Frida instrumentation; requires Python 3.10+, compatible Frida tooling and access to instrument the target, with coverage varying by platform and TLS library. | tool (Frida-based TLS capture; Python 3.10+) |
| Chrome DevTools MCP (access ref) | Official MCP server for Chrome network activity, runtime state, console output, performance traces; requires Node.js LTS and Chrome. | MCP server |

## Evidence to record

- Artifact path, size, SHA-256 (`sha256sum <artifact>`), file/tool versions, and exact commands or MCP calls.
- Proxy/tool + version, capture files (PCAP/HAR/logs), endpoint/config evidence, decrypted-traffic provenance (which tool decrypted what, how).
- Inferred vs observed separation: guessed names, inferred types, and emulator/model-only behavior are labeled inference, never fact.

## Limits

Coverage varies (friTap platform/TLS library; HTTP Toolkit automated setup per client type); pinned/encrypted channels may resist passive interception — record the resistance instead of claiming plaintext. No total-recovery guarantee applies across this toolkit: coverage is tool- and version-dependent (Personal §5).

## Cross-references

[`protocol-decode-and-fuzz-message-formats`](../protocol-decode-and-fuzz-message-formats/protocol.md); [`static-unpack-web-code`](../static-unpack-web-code/protocol.md); [`platform-decode-javascript-and-hermes-bytecode`](../platform-decode-javascript-and-hermes-bytecode/protocol.md)

## Migrated from SKILL.md (SSS remediation)

Read and follow the protocol SSOT:

[`references/platform-intercept-web-and-app-traffic/protocol.md`](../../references/platform-intercept-web-and-app-traffic/protocol.md)

Scope/safety: Authorization gate: only software you own or hold written permission to analyze; dynamic execution only in an isolated, disposable sandbox with no production credentials. Obfuscation raises analysis cost; it is never a security boundary.
