# vite-mcp-a2a

## Why

Two OpenCode agents should be able to talk to each other over the internal
LAN with the A2A protocol, without any chat tool in the data path, and the
traffic should be visible to a human. Today OpenCode only surfaces MCP
servers in its panel, and there is no A2A peer in the toolkit set.

## What changes

- Add `shared/mcp/vite-mcp-stateless/`: a Vite-served lab agent that exposes
  a stateless MCP endpoint at `/mcp` and a real A2A 1.0 surface at the root
  (official `@a2a-js/sdk` handlers: agent card, JSON-RPC and HTTP+JSON
  bindings, tasks with SSE streaming), plus a live status dashboard.
- Add `shared/mcp/vite-mcp-stateless/bridge/`: an `@a2a-js/sdk`-free
  ViteMCP stdio client (`a2a-bridge`) with `a2a_discover`, `a2a_send` and
  `a2a_get_task` tools, so A2A calls appear in the OpenCode panel and
  transcript. Vendor-neutral by construction.
- Add a Blood inbox TUI (`bridge/tuiapp`) to visualize A2A turns (inbound/outbound).
- Correct architecture toward hexagonal ports/adapters: a2a-rs as target A2A
  authority, DuckDB (`.duckdb`) as event/transcript store, viteMCP/TUI as
  read-only visualization.

## Non-goals

- No Cloudflare, tunnel, serverless or third-party agent deployment.
- No Slack (or any chat) transport for agent messages.
- No gRPC A2A binding in the POC (a2a-rs supports it as target adapter).

## Notes

- POC currently uses in-memory activity in viteMCP Node; target store is DuckDB.
- OpenSpec living spec lives at `openspec/specs/shared-mcp/a2a-bridge/spec.md`.
