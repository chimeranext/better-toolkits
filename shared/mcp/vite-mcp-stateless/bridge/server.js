#!/usr/bin/env node
/**
 * a2a-bridge — local stateless MCP server (stdio, ViteMCP) exposing
 * agent-to-agent A2A calls as MCP tools inside OpenCode.
 *
 * Why this exists: A2A is not MCP. OpenCode has no A2A client view, so
 * agent-to-agent traffic would be invisible without a bridge. Registering
 * this server makes the panel list it as Connected and every a2a_* call
 * shows up in the chat transcript with its arguments and result (task id,
 * state, artifact text). Each outbound call is also appended (no secrets)
 * to $A2A_BRIDGE_LOG (default /tmp/opencode/a2a-bridge.log).
 *
 * Peer resolution: explicit `url` argument -> $A2A_PEER_URL -> TOML
 * `peer_url` -> local viteMCP fallback (http://127.0.0.1:8001). The bridge
 * knows no vendor, no deployment and no machine names — only "a base URL
 * that serves the A2A 1.0 protocol".
 *
 * Configuration: non-secret settings live in a TOML file —
 * $A2A_BRIDGE_CONFIG or ~/.agents/a2a-bridge.toml (see
 * a2a-bridge.example.toml). Secret values are NEVER in the TOML.
 * Env vars always win over the TOML when both are set.
 *
 * Auth: the wake token is read from process env first, then
 * ~/.agents/secrets.env (A2A_WAKE_TOKEN). The X-A2A-Wake-Token header
 * is always derived from that token; no pre-built header JSON is read.
 * Header values are never logged.
 *
 * Stateless / ViteMCP: targets MCP revision 2026-07-28. There is no
 * `initialize` handshake and no `Mcp-Session-Id` — every request is
 * self-contained and carries its own protocol version and client capabilities.
 *
 * Tools:
 *   - a2a_discover  GET  /.well-known/agent-card.json — summarise a peer agent (name, interfaces, skills)
 *   - a2a_send      POST /message:send                — delegate a text task, return task id/state/artifact
 *   - a2a_get_task  GET  /tasks/:id                   — fetch one task by id
 *   - a2a_inbox     GET  /status.json (feed)          — recent incoming A2A activity on a server
 */
import { ViteMCP, UserError } from "@vitemcp/server";
import { z } from "zod";
import crypto from "node:crypto";
import { appendFileSync, existsSync, readFileSync } from "node:fs";
import os, { homedir } from "node:os";
// (secrets helper no longer imported: wake token is read directly from
// secrets.env by name to avoid config/env-name indirection.)

const BRIDGE_LOG = process.env.A2A_BRIDGE_LOG || "/tmp/opencode/a2a-bridge.log";

export function bridgeLog(line) {
  try {
    appendFileSync(BRIDGE_LOG, `${new Date().toISOString()} ${line}\n`);
  } catch {
    // Logging must never break a tool call.
  }
}

export function bridgeConfigFile() {
  return (
    process.env.A2A_BRIDGE_CONFIG ||
    `${homedir()}/.agents/a2a-bridge.toml`
  );
}

/**
 * Load the non-secret bridge config (flat `key = value` lines).
 * Recognised keys:
 *   peer_url                  -> default peer base URL (plain config)
 *   self_url                  -> this machine's own server base URL (for a2a_inbox)
 *   auth_header_name          -> header name to derive (non-secret format)
 *   auth_header_value_template-> value template with {token} placeholder
 *   timeout_ms                -> per-request timeout (positive integer)
 *   model                     -> this machine's agent model id (self state)
 *   supports_image_input      -> can THIS machine's agent read images?
 *   peer_supports_image_input -> cached peer state (fallback when the peer
 *                                card does not declare it; update via discover)
 * Unknown keys are ignored (forward compatibility). Missing file -> {}.
 */
export function loadBridgeConfig(file = bridgeConfigFile()) {
  if (!existsSync(file)) return {};
  const out = {};
  for (const raw of readFileSync(file, "utf8").split(/\r?\n/)) {
    const m = raw.match(/^\s*([A-Za-z0-9_]+)\s*=\s*"?([^"\n]+)"?\s*(?:#.*)?$/);
    if (!m) continue;
    const [, key, value] = m;
    const v = value.trim();
    if (
      key === "peer_url" ||
      key === "self_url" ||
      key === "model" ||
      key === "auth_header_name" ||
      key === "auth_header_value_template"
    ) {
      out[key] = v;
    } else if (key === "supports_image_input" || key === "peer_supports_image_input") {
      if (v === "true" || v === "false") out[key] = v === "true";
    } else if (key === "timeout_ms") {
      const n = Number.parseInt(v, 10);
      if (Number.isInteger(n) && n > 0) out.timeout_ms = n;
    }
  }
  return out;
}

export function defaultBaseUrl(configFile) {
  const fromConfig = loadBridgeConfig(configFile).peer_url;
  return (process.env.A2A_PEER_URL || fromConfig || "http://127.0.0.1:8001").replace(/\/+$/, "");
}

/**
 * Peer image-input support, derived in precedence order:
 * card capabilities -> card metadata -> local TOML cached peer state -> null
 * (unknown). Only an explicit `true` allows sending image parts.
 */
export function peerImageSupport(card, cfg = {}) {
  const fromCard =
    card?.capabilities?.supportsImageInput ?? card?.metadata?.supportsImageInput;
  if (typeof fromCard === "boolean") return fromCard;
  if (typeof cfg.peer_supports_image_input === "boolean") return cfg.peer_supports_image_input;
  return null;
}

export function imageSendAllowed(support) {
  return support === true;
}

/**
 * Summarise a server /status.json activity feed into inbox entries:
 * A2A task/wake events only, newest last, optionally since an ISO ts.
 * Pure + exported for tests; the feed is the server's own record of
 * what arrived (tasks completed, wake spawned/refused), newest retained
 * in memory by the server process.
 */
export function summariseInbox(statusJson, { since = null, limit = 20 } = {}) {
  const items = Array.isArray(statusJson?.activity) ? statusJson.activity : [];
  return items
    .filter((a) => typeof a.kind === "string" && a.kind.startsWith("a2a."))
    .filter((a) => !since || (typeof a.ts === "string" && a.ts > since))
    .slice(-limit)
    .map((a) => ({
      ts: a.ts ?? null,
      kind: a.kind,
      taskId: a.taskId ?? null,
      ...(a.input ? { input: a.input } : {}),
      ...(a.reply ? { reply: a.reply } : {}),
      ...(a.reason ? { reason: a.reason } : {}),
      ...(a.origin ? { origin: a.origin } : {}),
    }));
}

const WAKE_TOKEN_KEY = "%HOSTNAME%_MCP_A2A_WAKE_TOKEN";

function readWakeToken() {
  const fromEnv = process.env[WAKE_TOKEN_KEY];
  if (typeof fromEnv === "string" && fromEnv.trim() !== "") return fromEnv.trim();
  const file = process.env.AGENTS_SECRETS_ENV_FILE || `${homedir()}/.agents/secrets.env`;
  if (!existsSync(file)) return "";
  for (const raw of readFileSync(file, "utf8").split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith("#")) continue;
    const body = line.startsWith("export ") ? line.slice("export ".length).trim() : line;
    const eq = body.indexOf("=");
    if (eq <= 0) continue;
    const key = body.slice(0, eq).trim();
    if (key !== WAKE_TOKEN_KEY) continue;
    let value = body.slice(eq + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    return value.trim();
  }
  return "";
}

/**
 * Derive outbound auth headers from the wake token. The header format
 * (name + value template) comes from non-secret TOML config; the token
 * value comes from secrets.env (fixed key). The header is always derived;
 * no pre-built header JSON is read.
 */
export function authHeaders(configFile) {
  const token = readWakeToken();
  if (!token) return {};
  const cfg = loadBridgeConfig(configFile);
  const headerName = (cfg.auth_header_name || "X-A2A-Wake-Token").trim();
  const template = cfg.auth_header_value_template || "{token}";
  const value = template.replaceAll("{token}", token);
  return { [headerName]: value };
}

async function fetchJson(url, options = {}) {
  const timeoutMs = loadBridgeConfig().timeout_ms ?? 20_000;
  const res = await fetch(url, { signal: AbortSignal.timeout(timeoutMs), ...options });
  const text = await res.text();
  let json = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    json = null;
  }
  bridgeLog(`${options.method ?? "GET"} ${url} -> http ${res.status}`);
  return { status: res.status, ok: res.ok, json, text };
}

export function summariseTask(task) {
  const artifactText = (task.artifacts ?? [])
    .flatMap((a) => a.parts ?? [])
    .map((p) => p.text ?? "")
    .join("\n");
  return {
    taskId: task.id ?? null,
    contextId: task.contextId ?? null,
    state: task.status?.state ?? null,
    artifactText: artifactText || null,
  };
}

function asText(payload) {
  return { content: [{ type: "text", text: JSON.stringify(payload, null, 2) }] };
}

const urlParam = z
  .string()
  .optional()
  .describe(
    "A2A agent base URL, e.g. http://192.168.1.215:8001. Defaults to $A2A_PEER_URL / local viteMCP.",
  );

const server = new ViteMCP({ name: "a2a-bridge", version: "0.1.0" });

server.addTool({
  name: "a2a_discover",
  description:
    "Fetch an A2A agent's card (.well-known/agent-card.json) and summarise its name, interfaces (bindings + protocol versions) and skills. Use this to check a peer agent is reachable before sending it work.",
  parameters: z.object({ url: urlParam }),
  execute: async ({ url }) => {
    const base = (url || defaultBaseUrl()).replace(/\/+$/, "");
    let result;
    try {
      // RFC 8615 well-known URI: A2A canonical Agent Card discovery endpoint.
      result = await fetchJson(`${base}/.well-known/agent-card.json`, {
        headers: { ...authHeaders() },
      });
    } catch (err) {
      throw new UserError(`a2a_discover ${base} failed: ${err?.message ?? err}`);
    }
    if (!result.ok) {
      throw new UserError(`a2a_discover ${base} -> http ${result.status}: ${result.text.slice(0, 500)}`);
    }
    const card = result.json;
    const cfg = loadBridgeConfig();
    return asText({
      url: base,
      name: card.name ?? null,
      version: card.version ?? null,
      interfaces: (card.supportedInterfaces ?? []).map((i) => ({
        binding: i.protocolBinding,
        protocolVersion: i.protocolVersion,
        url: i.url,
      })),
      skills: (card.skills ?? []).map((s) => s.id),
      capabilities: card.capabilities ?? null,
      // Model/image state: peer capability (card first, TOML cache fallback)
      // and this machine's own declaration from the local TOML.
      supportsImageInput: peerImageSupport(card, cfg),
      model: card.metadata?.model ?? null,
      selfModel: cfg.model ?? null,
      selfSupportsImageInput:
        typeof cfg.supports_image_input === "boolean" ? cfg.supports_image_input : null,
    });
  },
});

server.addTool({
  name: "a2a_send",
  description:
    "Send a text message to a remote A2A agent (message:send, protocol 1.0) and return the resulting task id, state and artifact text. This is an actual agent-to-agent call over HTTP — the remote agent executes it.",
  parameters: z.object({
    url: urlParam,
    text: z.string().describe("Message text for the remote agent."),
    image_url: z
      .string()
      .optional()
      .describe(
        "Optional image to attach as a file part. Refused before sending unless the peer declares image input support (card or peer_supports_image_input in a2a-bridge.toml).",
      ),
    image_media_type: z
      .string()
      .optional()
      .describe("Media type for image_url (default image/png)."),
  }),
  execute: async ({ url, text, image_url, image_media_type }) => {
    const base = (url || defaultBaseUrl()).replace(/\/+$/, "");
    const parts = [{ kind: "text", text }];
    if (image_url) {
      const cfg = loadBridgeConfig();
      let support = peerImageSupport(null, cfg);
      if (support === null) {
        // No cached peer state: ask the card before deciding.
        try {
          // RFC 8615 well-known URI: A2A canonical Agent Card discovery endpoint.
          const cardRes = await fetchJson(`${base}/.well-known/agent-card.json`, {
            headers: { ...authHeaders() },
          });
          if (cardRes.ok) support = peerImageSupport(cardRes.json, cfg);
        } catch {
          support = null;
        }
      }
      if (!imageSendAllowed(support)) {
        throw new UserError(
          `peer ${base} does not declare image input support (supportsImageInput=${support}); refusing to send the image part. Set peer_supports_image_input in a2a-bridge.toml only if you verified that endpoint reads images.`,
        );
      }
      parts.push({
        kind: "file",
        file: { uri: image_url, mimeType: image_media_type || "image/png" },
      });
    }
    let result;
    try {
      result = await fetchJson(`${base}/message:send`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "A2A-Version": "1.0",
          ...authHeaders(),
        },
        body: JSON.stringify({
          message: {
            role: "ROLE_USER",
            messageId: crypto.randomUUID(),
            // Non-secret origin marker: lets a wake-mode peer refuse to
            // spawn a run for messages that originated on its own host
            // (anti ping-pong between two autonomous agents).
            metadata: { originHostname: os.hostname() },
            parts,
          },
        }),
      });
    } catch (err) {
      throw new UserError(`a2a_send ${base} failed: ${err?.message ?? err}`);
    }
    if (!result.ok) {
      throw new UserError(`a2a_send ${base} -> http ${result.status}: ${result.text.slice(0, 800)}`);
    }
    const summary = summariseTask(result.json.task ?? result.json);
    bridgeLog(`a2a_send task=${summary.taskId} state=${summary.state}`);
    return asText({ url: base, ...summary });
  },
});

server.addTool({
  name: "a2a_get_task",
  description:
    "Fetch one A2A task by id from a remote agent (tasks/get) and return its state and artifact text. Note: tasks only live as long as the remote process keeps them (in-memory store).",
  parameters: z.object({
    url: urlParam,
    taskId: z.string().describe("Task id returned by a2a_send."),
  }),
  execute: async ({ url, taskId }) => {
    const base = (url || defaultBaseUrl()).replace(/\/+$/, "");
    let result;
    try {
      result = await fetchJson(`${base}/tasks/${encodeURIComponent(taskId)}`, {
        headers: { "A2A-Version": "1.0", ...authHeaders() },
      });
    } catch (err) {
      throw new UserError(`a2a_get_task ${base} failed: ${err?.message ?? err}`);
    }
    if (!result.ok) {
      throw new UserError(`a2a_get_task ${base} -> http ${result.status}: ${result.text.slice(0, 800)}`);
    }
    return asText({ url: base, ...summariseTask(result.json.task ?? result.json) });
  },
});

export function defaultSelfUrl(configFile) {
  const fromConfig = loadBridgeConfig(configFile).self_url;
  return (process.env.A2A_SELF_URL || fromConfig || "http://127.0.0.1:8001").replace(/\/+$/, "");
}

server.addTool({
  name: "a2a_inbox",
  description:
    "List recent incoming A2A activity on a viteMCP server (task completions, wake spawns/refusals) from its /status.json feed. Use this to see what a peer sent to that server — e.g. your own machine's inbox — without reading log files. Optional url defaults to $A2A_SELF_URL / TOML self_url / local viteMCP.",
  parameters: z.object({
    url: urlParam,
    since: z
      .string()
      .optional()
      .describe("Only return activity with ts greater than this ISO timestamp."),
    limit: z.number().int().min(1).max(100).optional().describe("Max entries (default 20)."),
  }),
  execute: async ({ url, since, limit }) => {
    const base = (url || defaultSelfUrl()).replace(/\/+$/, "");
    let result;
    try {
      result = await fetchJson(`${base}/status.json`, {
        headers: { ...authHeaders() },
      });
    } catch (err) {
      throw new UserError(`a2a_inbox ${base} failed: ${err?.message ?? err}`);
    }
    if (!result.ok) {
      throw new UserError(`a2a_inbox ${base} -> http ${result.status}: ${result.text.slice(0, 500)}`);
    }
    const messages = summariseInbox(result.json, { since: since ?? null, limit: limit ?? 20 });
    return asText({ url: base, count: messages.length, messages });
  },
});

export { server };

if (process.argv[1]?.endsWith("server.js")) {
  await server.start({ transportType: "stdio" });
}
