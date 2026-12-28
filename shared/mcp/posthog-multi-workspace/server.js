#!/usr/bin/env node
/**
 * posthog-multi-workspace — local, stateless ViteMCP server (stdio) for a
 * self-hosted PostHog instance.
 *
 * Why this exists: the previous `posthog` MCP entry pointed at the PostHog
 * **SaaS** cloud (`https://mcp.posthog.com/mcp`), which sends product/behavioral
 * data off-site and contradicts the studio decision to self-host PostHog via
 * Podman hobby-deploy. This server talks to the self-hosted instance over its
 * REST API using a per-call `POSTHOG_PERSONAL_API_KEY` — no cloud MCP, no
 * embedded secret.
 *
 * Stateless / ViteMCP: identical pattern to `stitch-multi-workspace` and
 * `notion-multi-workspace` — `start({ transportType: "stdio" })`, config only from
 * env at call time, `fetch`/auth injectable for tests.
 *
 * Tools:
 *  -   posthog_query  run a PostHog insight/trend query against the instance
 *  -   posthog_funnel  compute a funnel query against the instance
 *  -   posthog_retention  run a retention query against the instance
 */
import { ViteMCP, UserError } from "@vitemcp/server";
import { z } from "zod";
import { existsSync, readFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import {
  readSecretFromEnv,
  resolveEnvNameReference,
  secretsEnvFile,
} from "../lib/secrets-env.js";

const DEFAULT_HOST = "http://localhost:8000";

/**
 * Multi-workspace credentials: ~/.config/posthog/credentials.toml holds
 * one env var NAME per PostHog workspace/instance plus a `default` workspace
 * name. Per-alias keys: `<alias>` (API key env var NAME), `<alias>_host`
 * (base URL), `<alias>_project_id` (project id). TOML MUST NOT contain
 * literal secrets; the alias value is an env var name resolved via
 * process env then ~/.agents/secrets.env.
 * Resolution order: explicit `workspace` param -> POSTHOG_* env vars ->
 * secrets.env -> credentials.toml default.
 * Override paths with POSTHOG_CREDENTIALS_FILE / AGENTS_SECRETS_ENV_FILE.
 */
export function credentialsFile() {
  return (
    process.env.POSTHOG_CREDENTIALS_FILE ||
    join(homedir(), ".config", "posthog", "credentials.toml")
  );
}

export function loadPosthogCredentials(file = credentialsFile()) {
  if (!existsSync(file)) return {};
  const out = {};
  for (const raw of readFileSync(file, "utf8").split(/\r?\n/)) {
    const m = raw.match(/^\s*([A-Za-z0-9_-]+)\s*=\s*"?([^"\n]+)"?\s*$/);
    if (m) out[m[1]] = m[2].trim();
  }
  return out;
}

function cleanHost(v) {
  return (v || "").trim().replace(/\/$/, "");
}

/** Resolve {key, host, projectId} for one workspace (see header). */
export function resolvePosthogConfig(workspace) {
  const creds = loadPosthogCredentials();
  const names = Object.keys(creds).filter(
    (k) => k !== "default" && !k.endsWith("_host") && !k.endsWith("_project_id"),
  );
  const envKey = readSecretFromEnv("POSTHOG_PERSONAL_API_KEY");
  const envHost = cleanHost(process.env.POSTHOG_HOST);
  const envProject = process.env.POSTHOG_PROJECT_ID?.trim();
  if (workspace) {
    const ref = creds[workspace];
    if (!ref) {
      throw new UserError(
        `Unknown PostHog workspace "${workspace}" (available: ${names.join(", ") || "none"})`,
      );
    }
    return {
      key: resolveEnvNameReference(ref, `PostHog workspace "${workspace}"`),
      host: cleanHost(creds[`${workspace}_host`]) || envHost || DEFAULT_HOST,
      projectId: creds[`${workspace}_project_id`] || envProject || "1",
    };
  }
  if (envKey) {
    return { key: envKey, host: envHost || DEFAULT_HOST, projectId: envProject || "1" };
  }
  if (creds.default) {
    const alias = String(creds.default).trim();
    if (!creds[alias]) {
      throw new UserError(
        `PostHog default workspace "${alias}" is not defined in ${credentialsFile()}`,
      );
    }
    return {
      key: resolveEnvNameReference(creds[alias], `PostHog default workspace "${alias}"`),
      host: cleanHost(creds[`${alias}_host`]) || envHost || DEFAULT_HOST,
      projectId: creds[`${alias}_project_id`] || envProject || "1",
    };
  }
  throw new UserError(
    `POSTHOG_PERSONAL_API_KEY is not set in process env or ${secretsEnvFile()} and no default workspace exists in ${credentialsFile()}`,
  );
}

function unknownWorkspace(workspace, creds) {
  const names = Object.keys(creds).filter(
    (k) => k !== "default" && !k.endsWith("_host") && !k.endsWith("_project_id"),
  );
  return new UserError(
    `Unknown PostHog workspace "${workspace}" (available: ${names.join(", ") || "none"})`,
  );
}

/**
 * Resolve the self-hosted PostHog base URL. Independent of the API key:
 * explicit alias host -> env -> TOML default alias host -> default URL.
 * Throws only for an unknown explicit workspace.
 */
export function host(workspace) {
  const creds = loadPosthogCredentials();
  if (workspace) {
    if (!creds[workspace]) throw unknownWorkspace(workspace, creds);
    return cleanHost(creds[`${workspace}_host`]) || cleanHost(process.env.POSTHOG_HOST) || DEFAULT_HOST;
  }
  const envHost = cleanHost(process.env.POSTHOG_HOST);
  if (envHost) return envHost;
  if (creds.default && creds[`${creds.default}_host`]) {
    return cleanHost(creds[`${creds.default}_host`]);
  }
  return DEFAULT_HOST;
}

/** Require the personal API key; throw a clear UserError when missing. */
export function requireKey(workspace) {
  return resolvePosthogConfig(workspace).key;
}

/**
 * Which project to query (POSTHOG_PROJECT_ID or the first project).
 * Independent of the API key, like `host()`.
 */
export function projectId(workspace) {
  const creds = loadPosthogCredentials();
  if (workspace) {
    if (!creds[workspace]) throw unknownWorkspace(workspace, creds);
    return creds[`${workspace}_project_id`] || process.env.POSTHOG_PROJECT_ID?.trim() || "1";
  }
  if (process.env.POSTHOG_PROJECT_ID?.trim()) return process.env.POSTHOG_PROJECT_ID.trim();
  if (creds.default && creds[`${creds.default}_project_id`]) {
    return creds[`${creds.default}_project_id`];
  }
  return "1";
}

/**
 * Call the self-hosted PostHog REST API. Stateless: reads the personal API key
 * from env at call time. `fetchFn` is injectable for tests.
 * Returns the parsed JSON body. The project id is used as a fallback for the
 * `token` that PostHog's personal API key auth expects; for REST the key is
 * sent as a Bearer token.
 */
export async function posthogApi(path, { method = "GET", body, fetchFn = fetch, workspace } = {}) {
  const cfg = resolvePosthogConfig(workspace);
  const base = cfg.host;
  const key = cfg.key;
  const url = `${base}/api/projects/${cfg.projectId}${path}`;
  const res = await fetchFn(url, {
    method,
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`PostHog API ${res.status} on ${path}: ${text.slice(0, 300)}`);
  }
  return res.json();
}

/**
 * Run a PostHog query (insight/trend). Accepts the JSON `query` object that the
 * PostHog "query runner" uses, and returns the structured result.
 */
export const runQuery = async (query, { fetchFn = fetch, workspace } = {}) => {
  if (!query || typeof query !== "object") throw new UserError("query is required (object)");
  return posthogApi("/query/", { method: "POST", body: { query }, fetchFn, workspace });
};

const workspaceParam = z
  .string()
  .optional()
  .describe("PostHog workspace alias from ~/.config/posthog/credentials.toml (default: POSTHOG_* env or toml default)");

const server = new ViteMCP({ name: "posthog-multi-workspace", version: "0.2.1" });

server.addTool({
  name: "posthog_query",
  description:
    "Run a PostHog insight/trend query against the self-hosted instance (POSTHOG_HOST, default http://localhost:8000). Auth via POSTHOG_PERSONAL_API_KEY (env) or a credentials.toml workspace. Returns the structured query result. Never touches mcp.posthog.com.",
  parameters: z.object({
    query: z.any().describe("PostHog query object (e.g. { kind: 'TrendsQuery', series: [{ event: 'pageview' }] })"),
    workspace: workspaceParam,
  }),
  execute: async ({ query, workspace }) => {
    const result = await runQuery(query, { workspace });
    return { content: [{ type: "text", text: JSON.stringify(result, null, 2) }] };
  },
});

server.addTool({
  name: "posthog_funnel",
  description:
    "Run a PostHog funnel query against the self-hosted instance. Requires a series of events/actions and returns the funnel breakdown.",
  parameters: z.object({
    events: z.array(z.string()).min(1).describe("Ordered event names that define the funnel steps"),
    date_from: z.string().optional().describe('e.g. "-30d" or "2026-01-01"'),
    workspace: workspaceParam,
  }),
  execute: async ({ events, date_from, workspace }) => {
    const query = {
      kind: "FunnelsQuery",
      series: events.map((event) => ({ kind: "EventsNode", event })),
      ...(date_from ? { dateRange: { date_from } } : {}),
    };
    const result = await runQuery(query, { workspace });
    return { content: [{ type: "text", text: JSON.stringify(result, null, 2) }] };
  },
});

server.addTool({
  name: "posthog_retention",
  description:
    "Run a PostHog retention query against the self-hosted instance. Returns cohort retention by period.",
  parameters: z.object({
    target_event: z.string().describe("The event users return for (retention target)"),
    returning_event: z.string().optional().describe("The event that marks a returning user"),
    period: z.enum(["Day", "Week", "Month"]).optional().default("Week"),
    workspace: workspaceParam,
  }),
  execute: async ({ target_event, returning_event, period, workspace }) => {
    const query = {
      kind: "RetentionQuery",
      retentionFilter: {
        target_entity: { kind: "EventsNode", event: target_event },
        returning_entity: returning_event ? { kind: "EventsNode", event: returning_event } : undefined,
        period,
      },
    };
    const result = await runQuery(query, { workspace });
    return { content: [{ type: "text", text: JSON.stringify(result, null, 2) }] };
  },
});

if (process.argv[1]?.endsWith("server.js")) {
  await server.start({ transportType: "stdio" });
}
