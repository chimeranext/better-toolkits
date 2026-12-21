#!/usr/bin/env node
/**
 * stitch-multi-workspace — local stateless ViteMCP server (stdio) for Google Stitch.
 *
 * Why this exists: the public `google-stitch-mcp` package hardcodes an
 * `X-Goog-Api-Key: "YOUR-API-KEY"` placeholder and was left disabled pending an
 * auth design. This server replaces it with a local, stateless ViteMCP server
 * that authenticates with **no API key at all**:
 *
 *   - `Authorization: Bearer <token>` where token = `gcloud auth print-access-token`
 *   - `X-Goog-User-Project: <GCP_PROJECT_NUMBER>` for quota attribution
 *
 * Config comes from env or ~/.config/stitch/credentials.toml (never from
 * config JSON in the repo, chat, or logs):
 *   - `STITCH_GCP_PROJECT` (GCP project NUMBER, for the X-Goog-User-Project header)
 *   - `STITCH_PROJECT_ID`   (Stitch project id, used as the default `projectId`)
 * Multi-workspace: the TOML holds `<alias>_gcp_project` and
 * `<alias>_project_id` per alias plus a `default` alias. Resolution:
 * explicit `workspace` param -> env vars -> TOML default. The TOML
 * stores project configuration only; the access token is still minted
 * per call via gcloud and never persisted.
 *
 * The reference for the wire protocol is the vendored `fetch_stitch.sh`:
 * Stitch MCP is a JSON-RPC endpoint at `https://stitch.googleapis.com/mcp`
 * that speaks the classic MCP handshake: `initialize` (protocolVersion
 * 2024-11-05) → `notifications/initialized` → `tools/call` with tool
 * `get_screen` and args `{ projectId, screenId }` (projectId = Stitch project
 * id, NOT the GCP project number).
 *
 * Tools:
 *   -  get_screen   fetch a Stitch screen's design assets (screenshot/Html/CSS
 *                   download URLs) from its project.
 *
 * Stateless: every `tools/call` shells out to `gcloud auth print-access-token`
 * at call time, so the server holds no session and no secret.
 */
import { ViteMCP, UserError } from "@vitemcp/server";
import { z } from "zod";
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

const API = "https://stitch.googleapis.com/mcp";
const PROTOCOL_VERSION = "2024-11-05";

/**
 * Read a required env var. Throws a UserError naming the var so the MCP client
 * sees a clear, non-crashing message.
 */
export function requireEnv(name) {
  const v = process.env[name];
  if (!v || !v.trim()) {
    throw new UserError(`${name} is not set in the server environment`);
  }
  return v.trim();
}

/**
 * Multi-workspace project config: ~/.config/stitch/credentials.toml holds
 * `<alias>_gcp_project` and `<alias>_project_id` per workspace plus a
 * `default` alias. Resolution order: explicit `workspace` param ->
 * STITCH_* env vars -> credentials.toml default. The file is flat
 * key = "value" (no tables). Override the path with
 * STITCH_CREDENTIALS_FILE (used by tests).
 */
export function credentialsFile() {
  return (
    process.env.STITCH_CREDENTIALS_FILE ||
    join(homedir(), ".config", "stitch", "credentials.toml")
  );
}

export function loadStitchCredentials(file = credentialsFile()) {
  if (!existsSync(file)) return {};
  const out = {};
  for (const raw of readFileSync(file, "utf8").split(/\r?\n/)) {
    const m = raw.match(/^\s*([A-Za-z0-9_-]+)\s*=\s*"?([^"\n]+)"?\s*$/);
    if (m) out[m[1]] = m[2].trim();
  }
  return out;
}

/** Resolve {gcpProject, projectId?} for one workspace (see header). */
export function resolveStitchConfig(workspace) {
  const creds = loadStitchCredentials();
  const names = [
    ...new Set(
      Object.keys(creds)
        .filter((k) => k.endsWith("_gcp_project"))
        .map((k) => k.slice(0, -"_gcp_project".length)),
    ),
  ];
  if (workspace) {
    if (!creds[`${workspace}_gcp_project`]) {
      throw new UserError(
        `Unknown Stitch workspace "${workspace}" (available: ${names.join(", ") || "none"})`,
      );
    }
    return {
      gcpProject: creds[`${workspace}_gcp_project`],
      projectId: creds[`${workspace}_project_id`] || undefined,
    };
  }
  const envGcp = process.env.STITCH_GCP_PROJECT?.trim();
  if (envGcp) {
    return {
      gcpProject: envGcp,
      projectId: process.env.STITCH_PROJECT_ID?.trim() || undefined,
    };
  }
  if (creds.default && creds[`${creds.default}_gcp_project`]) {
    const alias = creds.default;
    return {
      gcpProject: creds[`${alias}_gcp_project`],
      projectId: creds[`${alias}_project_id`] || undefined,
    };
  }
  throw new UserError(
    `STITCH_GCP_PROJECT is not set in the server environment and no default workspace exists in ${credentialsFile()}`,
  );
}

/**
 * Obtain a Google Cloud OAuth access token by shelling out to gcloud at call
 * time. Stateless: no token is stored between calls. `spawnSync` captures the
 * child's stderr into `r.stderr` (never the parent's stderr), so this never
 * leaks a suppressed signal on the server's own stderr.
 */
export function gcloudAccessToken({ spawn = spawnSync } = {}) {
  const r = spawn("gcloud", ["auth", "print-access-token"], { encoding: "utf8" });
  if (r.status !== 0 || !r.stdout?.trim()) {
    const hint = (r.stderr || "").trim().slice(0, 300);
    throw new UserError(
      `gcloud auth print-access-token failed (exit ${r.status ?? "n/a"}): ${hint || "run 'gcloud auth login' first"}`
    );
  }
  return r.stdout.trim();
}

/**
 * Build the JSON-RPC `tools/call` body for get_screen (mirrors the vendored
 * fetch_stitch.sh request).
 */
export function buildGetScreenRequest(projectId, screenId) {
  return {
    jsonrpc: "2.0",
    id: 1,
    method: "tools/call",
    params: {
      name: "get_screen",
      arguments: { projectId, screenId },
    },
  };
}

/**
 * POST a JSON-RPC body to the Stitch MCP endpoint with the gcloud OAuth
 * Bearer token + X-Goog-User-Project headers. `fetchFn`/`tokenFn` are
 * injectable for tests.
 */
export async function callStitch(body, { fetchFn = fetch, tokenFn = gcloudAccessToken, workspace } = {}) {
  const token = tokenFn();
  const quotaProject = resolveStitchConfig(workspace).gcpProject;
  const res = await fetchFn(API, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      "X-Goog-User-Project": quotaProject,
    },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`Stitch MCP responded ${res.status}: ${text.slice(0, 300)}`);
  }
  return res.json();
}

/**
 * Normalize a Stitch `tools/call` response into a clean, structured result.
 * The screen payload is a nested JSON string inside `content[0].text`; we
 * surface the actionable download URLs.
 */
export function extractScreenResult(rpc) {
  if (rpc.error) {
    throw new UserError(`Stitch returned an error: ${JSON.stringify(rpc.error)}`);
  }
  const text = rpc.result?.content?.[0]?.text;
  if (typeof text !== "string") {
    throw new UserError("Stitch response had no text content");
  }
  try {
    const data = JSON.parse(text);
    return {
      screenshot_download_url: data.screenshot?.downloadUrl ?? null,
      html_download_url: data.htmlCode?.downloadUrl ?? null,
      css_download_url: data.cssCode?.downloadUrl ?? null,
    };
  } catch {
    // Not a JSON payload — surface the raw text.
    return { raw: text };
  }
}

const server = new ViteMCP({ name: "stitch-multi-workspace", version: "0.2.1" });

server.addTool({
  name: "get_screen",
  description:
    "Fetch a Stitch design screen's assets (screenshot / HTML / CSS download URLs) from a Stitch project. Authenticates via gcloud OAuth (Bearer token + X-Goog-User-Project); no API key. Needs a GCP project number (STITCH_GCP_PROJECT env or a credentials.toml workspace) and either STITCH_PROJECT_ID, a workspace default, or an explicit projectId.",
  parameters: z.object({
    projectId: z
      .string()
      .optional()
      .describe("Stitch project id (not the GCP project number); defaults to the workspace/env STITCH_PROJECT_ID"),
    screenId: z.string().describe("Stitch screen id to fetch"),
    workspace: z.string().optional().describe("Stitch workspace alias from ~/.config/stitch/credentials.toml (default: env or toml default)"),
  }),
  execute: async ({ projectId, screenId, workspace }) => {
    const cfg = resolveStitchConfig(workspace);
    const pid = projectId ?? cfg.projectId;
    if (!pid || !pid.trim()) {
      throw new UserError("STITCH_PROJECT_ID is not set and projectId was not provided");
    }
    const rpc = await callStitch(buildGetScreenRequest(pid.trim(), screenId), { workspace });
    return {
      content: [{ type: "text", text: JSON.stringify(extractScreenResult(rpc), null, 2) }],
    };
  },
});

if (process.argv[1]?.endsWith("server.js")) {
  await server.start({ transportType: "stdio" });
}
