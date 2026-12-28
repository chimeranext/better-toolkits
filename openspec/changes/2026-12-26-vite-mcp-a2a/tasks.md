# Tasks

- [x] Serve stateless MCP at `POST /mcp` (tools: ping, host_info, agent_card)
- [x] Serve A2A 1.0 surface (card, HTTP+JSON + JSON-RPC bindings, SSE streaming) via `@a2a-js/sdk`
- [x] Add `a2a-bridge` ViteMCP stdio client (discover / send / get_task) with vendor-neutral env config
- [x] Add server access log + `/status.json` dashboard feed
- [x] Bridge unit tests (`bridge/test/server.test.js`) and stdio verification (`bridge/verify-a2a-bridge.mjs`)
- [x] Verify LAN round-trip from a second machine (agent on 192.168.1.87 → server on 192.168.1.215:8001)
- [x] Register `a2a-bridge` in the local OpenCode MCP config and pass spawn probes
- [x] Add opt-in wake mode to the executor (token header, self-origin refusal, single-flight + cooldown) with unit-tested guard logic (`wake-guard.mjs`)
- [x] Verify wake e2e locally: valid token spawns a headless run; missing token and cooldown refuse deterministically
- [x] Add Blood A2A inbox TUI (`bridge/tuiapp`) showing inbound/outbound turns; source selectable by arg (URL/file)
- [x] Add local TUI controls: sort toggle (`s`), scroll, clear local view (`c`)
- [x] Add `POST /activity/clear` endpoint in viteMCP (source; requires running server reload)
- [x] Document Blood code conventions (`shared/references/conventions/language/blood.md`)
- [x] Correct OpenSpec living spec + change design/proposal for hexagonal target and DuckDB event store
- [x] Persist A2A activity events to DuckDB (`.duckdb`) with single-writer adapter (viteMCP Node POC; a2a-rs target)
- [x] Make TUI read from DuckDB event table (transcript/turns)
- [x] Make TUI clear DuckDB event table (real cache clear)
- [ ] Migrate A2A protocol authority to a2a-rs (target) and keep viteMCP/TUI read-only
