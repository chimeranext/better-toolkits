# Tasks

- [x] Serve stateless MCP at `POST /mcp` (tools: ping, host_info, agent_card)
- [x] Serve A2A 1.0 surface (card, HTTP+JSON + JSON-RPC bindings, SSE streaming) via `@a2a-js/sdk`
- [x] Add `a2a-bridge` ViteMCP stdio client (discover / send / get_task) with vendor-neutral env config
- [x] Add server access log + `/status.json` dashboard feed
- [x] Bridge unit tests (`bridge/test/server.test.js`) and stdio verification (`bridge/verify-a2a-bridge.mjs`)
- [x] Verify LAN round-trip from a second machine (agent on 192.168.1.87 → server on 192.168.1.215:8001)
- [x] Register `a2a-bridge` in the local OpenCode MCP config and pass spawn probes
