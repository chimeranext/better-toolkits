---
name: platform-intercept-web-and-app-traffic
description: >
  Intercept and inspect web/app traffic (HTTP/WebSocket/TLS/plaintext) and browser runtime state on authorized targets. Use when: protocol behavior, API shapes, or decrypted traffic must be observed between an authorized client and server/browser. Triggers on: `interceptar tráfico`, `Burp Suite`, `mitmproxy`, `Wireshark`, `TLS decrypt`, `Chrome DevTools`. See references/platform-intercept-web-and-app-traffic/protocol.md.
---

# platform-intercept-web-and-app-traffic

Read and follow the protocol SSOT:

[`references/platform-intercept-web-and-app-traffic/protocol.md`](../../references/platform-intercept-web-and-app-traffic/protocol.md)

Scope/safety: Authorization gate: only software you own or hold written permission to analyze; dynamic execution only in an isolated, disposable sandbox with no production credentials. Obfuscation raises analysis cost; it is never a security boundary.
