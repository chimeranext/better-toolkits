# Design

## Topology (proof of concept)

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
  └─ GET  / (dashboard) + /status.json (activity feed from access log)
```

## Patterns

- **Adapter (bridge):** wraps plain A2A HTTP calls as MCP tools, which is
  the only shape OpenCode can display and invoke natively.
- **Strategy (outbound auth):** peer URL and auth headers are injected
  configuration (`A2A_PEER_URL`, `A2A_AUTH_HEADERS_JSON`), never code.
  Any header set works (bearer, API key, tunnel service token) without
  naming a vendor. Malformed values fail loudly instead of degrading to
  unauthenticated calls.
- **Stateless transport (MCP side):** fresh server+transport per request,
  `sessionIdGenerator: undefined`, JSON responses. Nothing is kept
  between calls.
- **SDK-owned A2A semantics:** the official `@a2a-js/sdk` handlers own
  version negotiation, task lifecycle, SSE streaming and error shapes.
  The executor only publishes task → working → artifact → completed.

## Awareness

A2A has no persistent connection, so liveness is observed, not assumed:

- server access log (`<iso> <remoteAddress> <method> <path>`) plus the
  `/status.json` feed behind the dashboard at `/`;
- client side: `a2a-bridge` panel entry, tool-call transcript entries and
  `/tmp/opencode/a2a-bridge.log` (header values never logged).

## Known limits

- A2A tasks are in-memory only; a server restart loses them.
- No authentication in the LAN PoC; injected headers are the extension
  point if a peer ever requires them.
- The HTTP server is hosted by a Vite plugin for now. Consolidating it
  onto a single `@vitemcp/server` httpStream process with custom routes
  is a follow-up, not part of this change.
