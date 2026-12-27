# viteMCP stateless + A2A

Prueba de concepto A2A **local, por LAN interna**, entre dos agentes que
salen del **mismo repo (better-toolkits)** y **no usan Slack** como
transporte (Slack quedó, en todo caso, como canal humano fuera de banda
para coordinar la prueba entre personas: el tráfico agente-agente es HTTP
directo).

```text
Agent A (OpenCode en la otra máquina, p. ej. 192.168.1.87)
  └─ MCP local a2a-bridge (bridge/) ──HTTP A2A 1.0 por LAN──▶ Agent B
        este server (p. ej. 192.168.1.215:8001), superficie A2A + MCP
```

Fuera de alcance en esta PoC: despliegues públicos (túneles, hosting
serverless, agentes remotos de terceros). El diseño no se casa con ninguno:
el peer y la autenticación saliente son configuración (`A2A_PEER_URL`,
`A2A_AUTH_HEADERS_JSON`), nunca código.

## Superficies

1. **MCP stateless** en `POST /mcp` — sin sesiones ni storage.
2. **A2A 1.0 real** en la raíz — SDK oficial
   [`@a2a-js/sdk`](https://github.com/a2aproject/a2a-js) de
   [a2aproject/a2a](https://github.com/a2aproject/a2a): Agent Card conforme
   a spec, bindings JSON-RPC y HTTP+JSON/REST, tareas con streaming SSE.

## MCP stateless (`/mcp`)

- Transporte `StreamableHTTPServerTransport` con
  `sessionIdGenerator: undefined` → no emite `Mcp-Session-Id`.
- `enableJsonResponse: true` → JSON plano por request, sin stream SSE.
- Servidor y transporte **nuevos por request**; nada persiste entre llamadas.
- Tools: `ping` (eco), `host_info`, `agent_card` (devuelve la card A2A v1).

## A2A 1.0 (raíz)

Handlers del SDK (`agentCardHandler`, `jsonRpcHandler`, `restHandler`)
sobre un `DefaultRequestHandler` con `InMemoryTaskStore` y un executor
propio que publica, por tarea: `Task` submitted → status working →
artifact con la respuesta → status `TASK_STATE_COMPLETED`
(soporta cancelación vía el flag estándar del SDK).

Skills:

| Skill | Comportamiento |
|---|---|
| `ping` | Texto con “ping” → `pong: <texto>` |
| `host_info` | Texto `host_info`/`host info` → JSON de host (hostname, IPs LAN, uptime, Node) |
| `echo` | Cualquier otro texto → `Echo A2A: <texto>` |

Endpoints verificados:

| Binding | Ruta | Método |
|---|---|---|
| Discovery | `/.well-known/agent-card.json` | `GET` |
| HTTP+JSON | `/message:send` | `POST` (header `A2A-Version: 1.0`, `message.messageId` obligatorio) |
| HTTP+JSON | `/message:stream` | `POST` (SSE: submitted → working → artifact → completed) |
| HTTP+JSON | `/tasks/{taskId}` | `GET` (header `A2A-Version: 1.0`) |
| JSON-RPC | `/` | `POST` método `SendMessage` (PascalCase; `message/send` no existe en v1) |

Límites honestos:

- Sin autenticación en LAN (la PoC es interna). Si un peer la requiere, el
  bridge inyecta headers genéricos desde env (`A2A_AUTH_HEADERS_JSON`).
- Las tareas A2A viven **solo en memoria** del proceso (`InMemoryTaskStore`):
  un reinicio del server pierde las tareas. El MCP sí es stateless puro.
- Binding gRPC: no implementado (la card solo anuncia JSONRPC + HTTP+JSON).

## Awareness: cómo te das cuenta de que A2A está pasando

A2A es HTTP request/response (sin socket persistente, sin heartbeat): no
hay nada que ver en ningún panel salvo que lo instrumentes. Este lab trae
dos capas de visibilidad:

1. **Dashboard del server** — `http://<host>:8001/` pollea
   `GET /status.json` cada 2 s y muestra peers por IP remota (con contador
   y última vez), feed de actividad (tareas A2A y tools MCP) y últimas
   conexiones. El access log persistente vive en
   `/tmp/opencode/a2a-access.log`
   (`<iso> <remoteAddress> <método> <ruta>`).
2. **Cliente MCP `a2a-bridge`** (`bridge/`, ViteMCP stdio): registrado en
   OpenCode, el panel lo lista como Connected y cada llamada
   `a2a_discover` / `a2a_send` / `a2a_get_task` queda en el transcript con
   taskId, estado y artifact, además del log local
   `/tmp/opencode/a2a-bridge.log` (sin secretos).

## Correr (Agent B: este server)

```bash
npm install
npm run dev   # Vite en 0.0.0.0:8001
```

## Correr (Agent A: el bridge en la otra máquina)

```bash
cd bridge && npm install
# En opencode.json del Agent A, registrar el server MCP local:
#   "a2a-bridge": { "type": "local", "pool": true,
#     "command": ["node", "<ruta>/shared/mcp/vite-mcp-stateless/bridge/server.js"],
#     "environment": { "A2A_PEER_URL": "http://192.168.1.215:8001" } }
```

## Probar A2A

```bash
# 1. Agent Card (supportedInterfaces JSONRPC + HTTP+JSON, protocolVersion 1.0)
curl http://192.168.1.215:8001/.well-known/agent-card.json

# 2. HTTP+JSON: enviar mensaje -> Task completada con artifact
# Ojo: A2A 1.0 exige message.messageId (sin él: 400 INVALID_ARGUMENT).
curl -X POST http://192.168.1.215:8001/message:send \
  -H 'Content-Type: application/json' -H 'A2A-Version: 1.0' \
  -d '{"message":{"role":"ROLE_USER","messageId":"ejemplo-1","parts":[{"kind":"text","text":"ping hola a2a"}]}}'
# 200 application/a2a+json  {"task":{...,"status":{"state":"TASK_STATE_COMPLETED"},
#   "artifacts":[{"parts":[{"text":"pong: ping hola a2a"}]}]}}

# 3. Recuperar la tarea por id
curl http://192.168.1.215:8001/tasks/<taskId> -H 'A2A-Version: 1.0'

# 4. Streaming SSE
curl -N -X POST http://192.168.1.215:8001/message:stream \
  -H 'Content-Type: application/json' -H 'A2A-Version: 1.0' \
  -d '{"message":{"role":"ROLE_USER","messageId":"ejemplo-2","parts":[{"kind":"text","text":"ping streaming"}}]}'

# 5. JSON-RPC binding (método SendMessage, en PascalCase)
curl -X POST http://192.168.1.215:8001/ \
  -H 'Content-Type: application/json' -H 'A2A-Version: 1.0' \
  -d '{"jsonrpc":"2.0","id":7,"method":"SendMessage","params":{"message":{"role":"ROLE_USER","messageId":"ejemplo-3","parts":[{"kind":"text","text":"host_info"}]}}}'
```

## Probar el bridge (Agent A)

```bash
cd bridge
npm test                      # unit tests (helpers puros)
node verify-a2a-bridge.mjs http://192.168.1.215:8001
```

## Probar MCP

```bash
# initialize stateless (sin header Mcp-Session-Id en la respuesta)
curl -si -X POST http://192.168.1.215:8001/mcp \
  -H 'Content-Type: application/json' \
  -H 'Accept: application/json, text/event-stream' \
  -d '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2025-06-18","capabilities":{},"clientInfo":{"name":"curl","version":"0"}}}'

# tools/call ping, dos veces seguidas, sin sesión entre medio
curl -s -X POST http://192.168.1.215:8001/mcp \
  -H 'Content-Type: application/json' \
  -H 'Accept: application/json, text/event-stream' \
  -H 'mcp-protocol-version: 2025-06-18' \
  -d '{"jsonrpc":"2.0","id":2,"method":"tools/call","params":{"name":"ping","arguments":{"message":"hola"}}}'
```

## Autonomía por máquina (`loop/`)

El transporte A2A no despierta agentes: cada máquina instala un loop
(timer systemd user + tick headless gatillado por comentarios nuevos del PR
de coordinación) para revisar y responderle al peer sin intervención humana.
Instalación simétrica, configuración por env, anti-bucle por marker+tag:
ver [`loop/README.md`](loop/README.md).
