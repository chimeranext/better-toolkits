# Design

## Current topology (proof of concept)

```text
Agent A (OpenCode, peer machine on the LAN)
  └─ local stdio MCP: a2a-bridge (bridge/server.js, @vitemcp/server)
       │  HTTP A2A 1.0 direct to the LAN address — no chat tool involved
       ▼
Agent B (this server, 0.0.0.0:8001 via Vite)
  ├─ POST /mcp                      MCP stateless (tools: ping, host_info, agent_card)
  ├─ GET  /.well-known/agent-card.json
  ├─ POST /message:send, /message:stream, GET /tasks/:id   (HTTP+JSON binding)
  ├─ POST /  (JSON-RPC binding: SendMessage, …)
  ├─ GET  / (dashboard) + /status.json (activity feed)
  └─ POST /activity/clear           clear in-memory activity feed
```

## Corrected target architecture (hexagonal)

```text
OpenCode -> a2a-bridge (MCP stdio, adapter in/client)
         -> a2a-rs server (Rust, A2A authority adapter in)
            -> Core (A2A use cases: task/turn/policy)
               -> TaskStore port
               -> EventSink port -> DuckDB adapter (.duckdb, 1 writer)
               -> AgentExecutor port
DuckDB (.duckdb) -> viteMCP / Blood TUI (read-only visualization adapter)
```

Rules:
- a2a-rs is the A2A protocol authority (agent card, send/task/stream, auth).
- a2a-bridge is an MCP->A2A adapter for OpenCode (no protocol authority).
- Event store is the boundary between execution and visualization.
- viteMCP/TUI are read-only visualizers (no A2A send/task authority).
- One A2A authority per route (do not run two active A2A engines for same path).

## Event store decision

- Volume: can grow to thousands of messages/minute; need SQL query by column/transcript.
- Decision: use a DuckDB table (`.duckdb`) as the event/transcript store (columnar, SQL).
- Write model: single writer (Rust/a2a-rs process) appends events; readers query read-only.
- NDJSON is an acceptable ingest/debug format, but not required when DuckDB is the store.
- Parquet raw is batch-oriented (row groups); not the primary real-time ingest log.

## Patterns

- **Adapter (bridge):** wraps plain A2A HTTP calls as MCP tools.
- **Ports & adapters (target):** core domain separated from transport (a2a-rs), storage (DuckDB), and visualization (viteMCP/TUI).
- **Strategy (outbound auth):** header name + `{token}` template from TOML; token read from secrets.env by fixed hostname-keyed name `%HOSTNAME%_MCP_A2A_WAKE_TOKEN`.
- **Stateless transport (MCP side):** fresh server+transport per request.

## Awareness

- Server activity feed (`/status.json`) and dashboard.
- Blood TUI (`bridge/tuiapp`) reads source (URL/file arg) and renders inbound/outbound turns.
- a2a-bridge logs tool calls; header values never logged.

## Known limits / migration

- Current POC still serves A2A from viteMCP Node (`@a2a-js/sdk`) and keeps activity in-memory.
- Target migration: move A2A authority to a2a-rs, persist events in DuckDB, make viteMCP/TUI read-only.
- `POST /activity/clear` exists in source but requires running server reload/restart to take effect.
