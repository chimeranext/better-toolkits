# vite-mcp-a2a

## Requirements

### Requirement: A2A agent card discovery

The server MUST serve a spec-conformant A2A 1.0 Agent Card at
`GET /.well-known/agent-card.json` advertising JSONRPC and HTTP+JSON
interfaces at protocol version 1.0 and the skills `ping`, `host_info`
and `echo`.

#### Scenario: peer discovers the agent over the LAN

- **Given** a second machine on the same LAN
- **When** it requests `/.well-known/agent-card.json` from the server IP and port 8001
- **Then** it receives HTTP 200 with both interface bindings and the three skills

### Requirement: A2A message round-trip

The server MUST accept `message:send` (HTTP+JSON and the JSON-RPC
`SendMessage` method) and return a completed task whose artifact answers
the request: `pong: …` for ping texts, host JSON for `host_info`, and an
echo otherwise. Requests without `message.messageId`, without the
`A2A-Version: 1.0` header (REST) or with role values other than
`ROLE_USER` MUST be rejected by the SDK validation, not silently accepted.

#### Scenario: agent A delegates a task to agent B

- **Given** agent A runs the `a2a-bridge` MCP tools and agent B runs this server
- **When** agent A calls `a2a_send` with text containing "ping"
- **Then** B returns HTTP 200 with a task in `TASK_STATE_COMPLETED` and artifact text starting with `pong:`
- **And** `a2a_get_task` for that id returns the same completed task

### Requirement: streaming task updates

The server MUST support `message:stream` over SSE emitting submitted,
working, artifact and completed events for one task.

### Requirement: stateless MCP endpoint

The server MUST expose `POST /mcp` as a stateless MCP endpoint: no
`Mcp-Session-Id` is issued, and consecutive `tools/call` requests succeed
independently.

### Requirement: observable traffic

The server MUST record every request's remote address in an access log
and expose recent connections, detected peers and activity at
`GET /status.json` (rendered by the dashboard at `/`). The bridge MUST
log every outbound call (URL, status, task id) without header values.

### Requirement: vendor-neutral configuration

Neither the server nor the bridge MUST hardcode a vendor, a hostname or
a machine IP. Peer selection is explicit `url` argument, then
`A2A_PEER_URL`, then a localhost fallback. Outbound auth is derived
from the `A2A_WAKE_TOKEN` secret (bare token); the secrets env must not
store JSON values.

### Requirement: opt-in agent wake on A2A message

When `VITEMCP_AGENT_MODE=spawn` and a wake token is configured, an A2A
message presenting that token in the `x-a2a-wake-token` header MUST spawn
one headless agent run whose output becomes the task artifact. Messages
without a valid token, from the same hostname (`metadata.originHostname`),
while a spawn is in flight, or inside the cooldown MUST NOT spawn and MUST
be answered deterministically. With the mode off (the default) the
executor MUST never spawn.

#### Scenario: authorized peer wakes the local agent

- **Given** wake mode on, a token configured, and no spawn in flight or cooling down
- **When** a peer sends `message:send` with a valid `x-a2a-wake-token` header and a foreign `originHostname`
- **Then** exactly one headless run executes and its output is the completed task's artifact text

#### Scenario: unauthorized or self-origin message does not spawn

- **Given** wake mode on
- **When** a message arrives without the token, with a wrong token, or with `originHostname` equal to this hostname
- **Then** no run spawns, the task completes with the deterministic reply, and the refusal reason is recorded in the activity feed

### Requirement: no chat transport

Agent-to-agent traffic MUST travel directly over HTTP on the LAN. No
chat product (Slack or similar) may carry A2A payloads; human
coordination out of band is out of scope for this change.
