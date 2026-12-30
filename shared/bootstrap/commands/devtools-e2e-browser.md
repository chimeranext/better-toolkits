---
description: "Headed-only browser E2E over one shared CDP endpoint (devtools-e2e-browser MCP). Headless Chrome is terminally prohibited."
priority: 60
---

# /devtools-e2e-browser

Drive local E2E against **one visible Chrome** through the
`devtools-e2e-browser` MCP.

Read and follow [`shared/references/devtools-e2e-browser/protocol.md`](../../references/devtools-e2e-browser/protocol.md)
(protocol SSOT).

Hard rule: headless Chrome is **terminally prohibited**. There is no opt-out.
If the environment asks for headless, stop and fix the environment.
