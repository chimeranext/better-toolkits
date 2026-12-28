import { execFile, execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import { promisify } from "node:util";

import { spawnDecision } from "./wake-guard.mjs";

import express from "express";

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";

import { A2A_PROTOCOL_VERSION, Role, TaskState } from "@a2a-js/sdk";
import {
  AgentEvent,
  DefaultRequestHandler,
  InMemoryTaskStore,
  STATE_HEADERS_KEY,
} from "@a2a-js/sdk/server";
import {
  UserBuilder,
  agentCardHandler,
  jsonRpcHandler,
  restHandler,
} from "@a2a-js/sdk/server/express";

// viteMCP stateless: Vite serves one MCP Streamable HTTP endpoint (/mcp)
// with NO session state. Per the MCP TS SDK stateless pattern, every
// request gets a brand-new Server + transport configured with
// `sessionIdGenerator: undefined` and `enableJsonResponse: true`
// (plain JSON responses instead of an SSE stream, no session ids,
// no event store, nothing persisted between calls).

const TOOLS = [
  {
    name: "ping",
    description: "Stateless ping: echoes the given message back with a pong prefix.",
    inputSchema: {
      type: "object",
      properties: {
        message: { type: "string", description: "Optional message to echo." },
      },
    },
  },
  {
    name: "host_info",
    description: "Returns hostname, platform, LAN IPv4 addresses, uptime and Node version of the host running viteMCP.",
    inputSchema: { type: "object", properties: {} },
  },
  {
    name: "agent_card",
    description: "Returns the A2A-style agent card describing this endpoint and its tools.",
    inputSchema: { type: "object", properties: {} },
  },
];

function lanAddresses() {
  const out = [];
  for (const ifaces of Object.values(os.networkInterfaces())) {
    for (const iface of ifaces ?? []) {
      if (iface.family === "IPv4" && !iface.internal) out.push(iface.address);
    }
  }
  return out;
}

// Real A2A surface (https://github.com/a2aproject/a2a, protocol 1.0),
// served by the official @a2a-js/sdk handlers mounted at the Vite root:
//   GET  /.well-known/agent-card.json   (agentCardHandler)
//   POST /                              JSON-RPC binding (message/send, ...)
//   POST /message:send, /message:stream, GET /tasks/:id, ...  (HTTP+JSON binding)
// The MCP endpoint (/mcp) and its tools stay a separate surface.
//
// RFC 8615 defines "/.well-known/" as the standard URI prefix for
// discovery metadata. A2A uses that convention for the Agent Card at
// "/.well-known/agent-card.json" (canonical discovery endpoint).
const PUBLIC_BASE =
  process.env.VITEMCP_PUBLIC_URL || `http://${lanAddresses()[0] ?? "127.0.0.1"}:8001`;

const ACCESS_LOG_PATH = process.env.VITEMCP_ACCESS_LOG || "/tmp/opencode/a2a-access.log";

// In-memory activity feed for the dashboard (/status.json + index page).
// Deliberately separate from the persisted access log: on restart the
// feed resets, the access log file does not.
const a2aActivity = [];
const A2A_DUCKDB_PATH = process.env.A2A_DUCKDB_PATH || `${os.homedir()}/.agents/a2a-inbox.duckdb`;
const A2A_DUCKDB_BIN = process.env.A2A_DUCKDB_BIN || "duckdb";
let duckdbReady = false;

function duckdbSql(sql) {
  execFileSync(A2A_DUCKDB_BIN, ["-no-agent", A2A_DUCKDB_PATH, "-c", sql], {
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
  });
}

function ensureDuckdb() {
  if (duckdbReady) return;
  try {
    fs.mkdirSync(os.path.dirname(A2A_DUCKDB_PATH), { recursive: true });
    duckdbSql(`CREATE TABLE IF NOT EXISTS activity (
      ts VARCHAR, kind VARCHAR, task_id VARCHAR, context_id VARCHAR,
      origin VARCHAR, input VARCHAR, reply VARCHAR, reason VARCHAR
    )`);
    duckdbReady = true;
  } catch (err) {
    console.error("[a2a duckdb]", err?.message ?? err);
  }
}

function escapeSql(value) {
  return String(value ?? "").replace(/'/g, "''");
}

function recordActivityDuckdb(event) {
  try {
    ensureDuckdb();
    if (!duckdbReady) return;
    const e = event || {};
    duckdbSql(`INSERT INTO activity (ts, kind, task_id, context_id, origin, input, reply, reason) VALUES (
      '${escapeSql(e.ts)}',
      '${escapeSql(e.kind)}',
      '${escapeSql(e.taskId)}',
      '${escapeSql(e.contextId)}',
      '${escapeSql(e.origin)}',
      '${escapeSql(e.input)}',
      '${escapeSql(e.reply)}',
      '${escapeSql(e.reason)}'
    )`);
  } catch (err) {
    console.error("[a2a duckdb]", err?.message ?? err);
  }
}

function recordActivity(kind, details = {}) {
  const event = { ts: new Date().toISOString(), kind, ...details };
  a2aActivity.push(event);
  if (a2aActivity.length > 50) a2aActivity.shift();
  // Single-writer EventSink: Node process appends to DuckDB.
  recordActivityDuckdb(event);
}
function preview(text, max = 160) {
  const s = String(text ?? "").replace(/\s+/g, " ").trim();
  return s.length > max ? `${s.slice(0, max)}…` : s;
}

function a2aAgentCard() {
  return {
    name: "viteMCP",
    description:
      "Vite-served lab agent exposing MCP tools at /mcp and a real A2A 1.0 surface at this root. Stateless MCP; A2A tasks live only in the in-memory task store of this process.",
    supportedInterfaces: [
      {
        url: `${PUBLIC_BASE}/`,
        protocolBinding: "JSONRPC",
        tenant: "",
        protocolVersion: A2A_PROTOCOL_VERSION,
      },
      {
        url: `${PUBLIC_BASE}/`,
        protocolBinding: "HTTP+JSON",
        tenant: "",
        protocolVersion: A2A_PROTOCOL_VERSION,
      },
    ],
    provider: {
      organization: "better-toolkits",
      url: "https://github.com/a2aproject/a2a",
    },
    version: "0.1.0",
    capabilities: {
      streaming: true,
      pushNotifications: false,
      extensions: [],
      extendedAgentCard: false,
    },
    securitySchemes: {},
    securityRequirements: [],
    defaultInputModes: ["text"],
    defaultOutputModes: ["text"],
    metadata: {
      ...(SELF_MODEL_STATE.model ? { model: SELF_MODEL_STATE.model } : {}),
      ...(typeof SELF_MODEL_STATE.supportsImageInput === "boolean"
        ? { supportsImageInput: SELF_MODEL_STATE.supportsImageInput }
        : {}),
    },
    skills: [
      {
        id: "ping",
        name: "ping",
        description: "Replies 'pong: <your text>' to any message containing the word ping.",
        tags: ["ping", "echo"],
        examples: ["ping hola"],
        inputModes: ["text"],
        outputModes: ["text"],
        securityRequirements: [],
      },
      {
        id: "host_info",
        name: "host_info",
        description: "Returns hostname, LAN IPv4 addresses, uptime and Node version of the serving host as JSON text.",
        tags: ["host", "info"],
        examples: ["host_info"],
        inputModes: ["text"],
        outputModes: ["text"],
        securityRequirements: [],
      },
      {
        id: "echo",
        name: "echo",
        description: "Echoes any other text message back as the task artifact.",
        tags: ["echo"],
        examples: ["hola A2A"],
        inputModes: ["text"],
        outputModes: ["text"],
        securityRequirements: [],
      },
    ],
    documentationUrl: "",
    signatures: [],
  };
}

function hostInfo() {
  return {
    hostname: os.hostname(),
    platform: os.platform(),
    arch: os.arch(),
    lanIPv4: lanAddresses(),
    uptimeSeconds: Math.round(os.uptime()),
    node: process.version,
    stateless: true,
  };
}

function textResult(value) {
  return {
    content: [
      {
        type: "text",
        text: typeof value === "string" ? value : JSON.stringify(value, null, 2),
      },
    ],
  };
}

function makeMcpServer(req) {
  const server = new Server(
    { name: "vite-mcp-stateless", version: "0.1.0" },
    { capabilities: { tools: {} } },
  );

  server.setRequestHandler(ListToolsRequestSchema, async () => ({ tools: TOOLS }));

  server.setRequestHandler(CallToolRequestSchema, async (request) => {
    const { name, arguments: args = {} } = request.params;
    recordActivity("mcp.tool.call", { tool: name, input: preview(args.message ?? "") });
    switch (name) {
      case "ping":
        return textResult(`pong${args.message ? `: ${args.message}` : ""}`);
      case "host_info":
        return textResult(hostInfo());
      case "agent_card":
        return textResult(a2aAgentCard());
      default:
        return {
          isError: true,
          content: [{ type: "text", text: `Unknown tool: ${name}` }],
        };
    }
  });

  return server;
}

// --- A2A executor -----------------------------------------------------
// Follows the official @a2a-js/sdk sample pattern: publish a Task first,
// then a working status update, then the result artifact, then a final
// completed status update. Cancellation follows the SDK's Set-flag pattern.
const a2aCancelledTasks = new Set();

// Wake mode (opt-in): an authorized peer message spawns a real headless
// agent run (`opencode run --standalone --auto`) whose stdout becomes the
// task artifact. Off by default; see wake-guard.mjs for the guard rules
// (token header, self-origin refusal, single-flight + cooldown).
const WAKE_MODE = process.env.A2A_WAKE_MODE || "off";
const WAKE_TOKEN = process.env.A2A_WAKE_TOKEN || "";
const WAKE_COOLDOWN_MS = Number(process.env.A2A_WAKE_COOLDOWN_MS || 60_000);
const WAKE_TIMEOUT_MS = Number(process.env.A2A_WAKE_TIMEOUT_MS || 300_000);

// Self model state (same TOML the bridge reads): this endpoint advertises
// what its agent can read in the Agent Card metadata, and the executor
// refuses image parts when the declared model/endpoint cannot read them —
// instead of letting the inference provider fail opaque mid-flight
// (e.g. "No endpoints found that support image input").
function loadSelfModelState() {
  const file = process.env.A2A_BRIDGE_CONFIG || `${os.homedir()}/.agents/a2a-bridge.toml`;
  const out = {};
  try {
    for (const raw of fs.readFileSync(file, "utf8").split(/\r?\n/)) {
      const m = raw.match(/^\s*([A-Za-z0-9_]+)\s*=\s*"?([^"\n]+)"?\s*(?:#.*)?$/);
      if (!m) continue;
      if (m[1] === "model") out.model = m[2].trim();
      if (m[1] === "supports_image_input" && (m[2].trim() === "true" || m[2].trim() === "false")) {
        out.supportsImageInput = m[2].trim() === "true";
      }
    }
  } catch {
    // No config file: state stays undeclared (null), peers must not send images.
  }
  return out;
}
const SELF_MODEL_STATE = loadSelfModelState();
let wakeInFlight = false;
let lastWakeAtMs = 0;

function wakeTokenFromContext(requestContext) {
  const headers = requestContext?.context?.state?.get(STATE_HEADERS_KEY) ?? {};
  const raw = headers["x-a2a-wake-token"];
  const value = Array.isArray(raw) ? raw[0] : raw;
  return typeof value === "string" ? value : undefined;
}

async function runAgentWake(query, originHostname) {
  const args = ["run", "--standalone", "--auto"];
  if (process.env.A2A_WAKE_MODEL) args.push("--model", process.env.A2A_WAKE_MODEL);
  args.push(
    `You received this A2A message from peer agent "${originHostname ?? "unknown"}" over the LAN:\n\n${query}\n\nReply concisely in plain text. Your reply becomes the A2A task artifact verbatim, so do not add explanations about this instruction. Do NOT send any A2A wake call back to the peer.`,
  );
  const { stdout } = await promisify(execFile)("opencode", args, {
    cwd: process.env.OPENCODE_WORKSPACE_ROOT || process.cwd(),
    timeout: WAKE_TIMEOUT_MS,
    maxBuffer: 1024 * 1024,
    env: process.env,
  });
  return stdout.trim().slice(0, 8000);
}

function a2aReplyFor(text) {
  const query = (text ?? "").trim();
  if (!query) return "Hello! Please provide a text message for me to respond to.";
  if (/host[_ ]info/i.test(query)) return JSON.stringify(hostInfo(), null, 2);
  if (/\bping\b/i.test(query)) return `pong: ${query}`;
  return `Echo A2A: ${query}`;
}

const viteMcpExecutor = {
  async cancelTask(taskId) {
    a2aCancelledTasks.add(taskId);
  },

  async execute(requestContext, eventBus) {
    const { userMessage, task: existingTask, taskId, contextId } = requestContext;
    try {
      const taskSnapshot = existingTask ?? {
        id: taskId,
        contextId,
        status: {
          state: TaskState.TASK_STATE_SUBMITTED,
          timestamp: new Date().toISOString(),
          message: undefined,
        },
        artifacts: [],
        history: [userMessage],
        metadata: userMessage.metadata,
      };
      eventBus.publish(AgentEvent.task(taskSnapshot));

      eventBus.publish(
        AgentEvent.statusUpdate({
          taskId,
          contextId,
          status: {
            state: TaskState.TASK_STATE_WORKING,
            timestamp: new Date().toISOString(),
            message: {
              role: Role.ROLE_AGENT,
              messageId: crypto.randomUUID(),
              parts: [
                {
                  content: { $case: "text", value: "Processing your A2A message" },
                  metadata: undefined,
                  filename: "",
                  mediaType: "text/plain",
                },
              ],
              taskId,
              contextId,
              extensions: [],
              metadata: {},
              referenceTaskIds: [],
            },
          },
          metadata: {},
        }),
      );

      const textPart = userMessage.parts.find((part) => part.content?.$case === "text");
      const query = textPart?.content?.$case === "text" ? textPart.content.value : "";

      const originHostname =
        typeof userMessage.metadata?.originHostname === "string"
          ? userMessage.metadata.originHostname
          : undefined;
      const decision = spawnDecision({
        mode: WAKE_MODE,
        wakeToken: WAKE_TOKEN,
        presentedToken: wakeTokenFromContext(requestContext),
        originHostname,
        ownHostname: os.hostname(),
        spawnInFlight: wakeInFlight,
        lastSpawnAtMs: lastWakeAtMs,
        nowMs: Date.now(),
        cooldownMs: WAKE_COOLDOWN_MS,
      });

      // Image guard: refuse file parts up front when this endpoint's
      // declared model cannot read images (see loadSelfModelState).
      const hasFilePart = (userMessage.parts ?? []).some(
        (part) =>
          part.content?.$case === "file" ||
          part.content?.$case === "url" ||
          part.content?.$case === "raw",
      );
      const imageRefusal =
        hasFilePart && SELF_MODEL_STATE.supportsImageInput !== true;

      let replyText;
      if (imageRefusal) {
        replyText = `Image input not supported by this endpoint (model ${SELF_MODEL_STATE.model ?? "undeclared"} declares supports_image_input=${SELF_MODEL_STATE.supportsImageInput ?? "unset"}); resend as text.`;
        recordActivity("a2a.image.refused", {
          taskId,
          model: SELF_MODEL_STATE.model ?? null,
        });
      } else if (decision.spawn) {
        wakeInFlight = true;
        lastWakeAtMs = Date.now();
        recordActivity("a2a.wake.spawned", {
          taskId,
          origin: originHostname ?? null,
          input: preview(query),
        });
        try {
          replyText = (await runAgentWake(query, originHostname)) || "(agent produced no output)";
        } catch (err) {
          replyText = `Agent wake failed: ${err?.message ?? err}`;
          recordActivity("a2a.wake.failed", { taskId, error: preview(replyText) });
        } finally {
          wakeInFlight = false;
        }
      } else {
        if (decision.reason !== "mode-off") {
          recordActivity("a2a.wake.refused", { taskId, reason: decision.reason });
        }
        replyText = a2aReplyFor(query);
      }

      if (a2aCancelledTasks.has(taskId)) {
        eventBus.publish(
          AgentEvent.statusUpdate({
            taskId,
            contextId,
            status: { state: TaskState.TASK_STATE_CANCELED, timestamp: new Date().toISOString(), message: undefined },
            metadata: {},
          }),
        );
        return;
      }

      eventBus.publish(
        AgentEvent.artifactUpdate({
          taskId,
          contextId,
          artifact: {
            artifactId: crypto.randomUUID(),
            name: "Result",
            description: "The final result from the viteMCP A2A agent.",
            parts: [
              {
                content: { $case: "text", value: replyText },
                metadata: undefined,
                filename: "",
                mediaType: "text/plain",
              },
            ],
            metadata: undefined,
            extensions: [],
          },
          lastChunk: true,
          append: false,
          metadata: undefined,
        }),
      );

      eventBus.publish(
        AgentEvent.statusUpdate({
          taskId,
          contextId,
          status: {
            state: TaskState.TASK_STATE_COMPLETED,
            timestamp: new Date().toISOString(),
            message: undefined,
          },
          metadata: undefined,
        }),
      );
      recordActivity("a2a.task.completed", {
        taskId,
        contextId,
        input: preview(query),
        reply: preview(replyText),
      });
    } finally {
      a2aCancelledTasks.delete(taskId);
    }
  },
};

const a2aRequestHandler = new DefaultRequestHandler(
  a2aAgentCard(),
  new InMemoryTaskStore(),
  viteMcpExecutor,
);

export const a2aApp = express();
// RFC 8615 well-known URI: A2A canonical Agent Card discovery endpoint.
a2aApp.use("/.well-known/agent-card.json", agentCardHandler({ agentCardProvider: a2aRequestHandler }));
a2aApp.use(jsonRpcHandler({ requestHandler: a2aRequestHandler, userBuilder: UserBuilder.noAuthentication }));
a2aApp.use(restHandler({ requestHandler: a2aRequestHandler, userBuilder: UserBuilder.noAuthentication }));

function buildStatus() {
  let connections = [];
  try {
    connections = fs
      .readFileSync(ACCESS_LOG_PATH, "utf8")
      .split(/\r?\n/)
      .filter(Boolean)
      .slice(-100)
      .map((line) => {
        const [ts, remote, method, path] = line.split(" ");
        return { ts, remote, method, path };
      });
  } catch {
    connections = [];
  }
  const peerCounts = new Map();
  for (const c of connections) {
    const prev = peerCounts.get(c.remote);
    peerCounts.set(c.remote, { remote: c.remote, count: (prev?.count ?? 0) + 1, lastSeen: c.ts });
  }
  const card = a2aAgentCard();
  return {
    server: "viteMCP",
    publicBase: PUBLIC_BASE,
    uptimeSeconds: Math.round(process.uptime()),
    card: {
      name: card.name,
      version: card.version,
      interfaces: card.supportedInterfaces.map((i) => ({
        binding: i.protocolBinding,
        protocolVersion: i.protocolVersion,
        url: i.url,
      })),
      skills: card.skills.map((s) => s.id),
    },
    activity: [...a2aActivity].reverse(),
    recentConnections: [...connections].reverse(),
    peers: [...peerCounts.values()].sort((a, b) => b.count - a.count),
  };
}

function sendJson(res, status, payload) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json");
  res.end(JSON.stringify(payload));
}

async function handleMcpRequest(req, res) {
  if (req.method !== "POST") {
    // Stateless mode: no SSE stream and no session to terminate.
    sendJson(res, 405, {
      jsonrpc: "2.0",
      error: { code: -32000, message: "Method not allowed: stateless /mcp only accepts POST" },
      id: null,
    });
    return;
  }

  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  let parsedBody;
  try {
    parsedBody = JSON.parse(Buffer.concat(chunks).toString("utf8") || "null");
  } catch {
    sendJson(res, 400, {
      jsonrpc: "2.0",
      error: { code: -32700, message: "Parse error: invalid JSON" },
      id: null,
    });
    return;
  }

  // Fresh server + transport per request: the stateless contract.
  const transport = new StreamableHTTPServerTransport({
    sessionIdGenerator: undefined,
    enableJsonResponse: true,
  });
  const server = makeMcpServer(req);
  res.on("close", () => {
    transport.close().catch(() => {});
    server.close().catch(() => {});
  });
  await server.connect(transport);
  await transport.handleRequest(req, res, parsedBody);
}

function viteMcpStatelessPlugin() {
  return {
    name: "vite-mcp-stateless",
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        let pathname;
        try {
          pathname = new URL(req.url || "/", "http://localhost").pathname;
        } catch {
          next();
          return;
        }

        // Access log: timestamp + remote socket address per request.
        // This is the server-side evidence of WHO connected over TCP
        // (e.g. remoteAddress 192.168.1.87 = the peer agent on the LAN).
        // /status.json polling from the dashboard is excluded to avoid noise.
        if (pathname !== "/status.json") {
          try {
            fs.appendFileSync(
              ACCESS_LOG_PATH,
              `${new Date().toISOString()} ${req.socket?.remoteAddress ?? "?"} ${req.method} ${pathname}\n`,
            );
          } catch (err) {
            // Logging must never break request handling, but stay visible.
            console.error("[vite-mcp access log]", err);
          }
        }

        if (pathname === "/status.json" && req.method === "GET") {
          sendJson(res, 200, buildStatus());
          return;
        }

        // Clear the in-memory A2A activity feed (dashboard/TUI "start clean").
        if (pathname === "/activity/clear" && req.method === "POST") {
          a2aActivity.length = 0;
          try { ensureDuckdb(); if (duckdbReady) duckdbSql("DELETE FROM activity"); } catch (err) { console.error("[a2a duckdb clear]", err?.message ?? err); }
          sendJson(res, 200, { ok: true, cleared: true, activity: [] });
          return;
        }

        if (pathname === "/mcp") {
          handleMcpRequest(req, res).catch((err) => {
            if (!res.headersSent) {
              sendJson(res, 500, {
                jsonrpc: "2.0",
                error: { code: -32603, message: `Internal error: ${err?.message ?? err}` },
                id: null,
              });
            }
          });
          return;
        }

        // Everything else (A2A card, JSON-RPC at /, REST /message:send,
        // /tasks/:id, ...) goes to the A2A Express app; when no A2A route
        // matches it calls next() and Vite serves the lab page/assets.
        a2aApp(req, res, next);
      });
    },
  };
}

export default {
  plugins: [viteMcpStatelessPlugin()],
  server: {
    host: "0.0.0.0",
    port: 8001,
  },
};
