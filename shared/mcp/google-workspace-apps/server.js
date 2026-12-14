#!/usr/bin/env node
/**
 * google-apps-multi-workspace — local stateless ViteMCP server (stdio) over
 * rclone for Google Drive.
 *
 * Why this exists: the previous hand-rolled server resolved one remote at
 * startup (and then ignored it, hardcoding `gdrive:`), built shell command
 * strings with paths and the OAuth client_secret interpolated, and passed
 * `--drive-client-id/--drive-client-secret` on the argv. This replacement
 * keeps rclone as the engine (it already stores each remote's OAuth token
 * and, per its docs, each remote's own `client_id`/`client_secret` in the
 * rclone.conf section) and changes only the transport: `@vitemcp/server`
 * with zod schemas, `execFile` argv execution, and per-call remote
 * resolution (multi-workspace, like linear/slack).
 *
 * Evidence for own-client-per-remote:
 *   - https://rclone.org/drive/#making-your-own-client-id — rclone's shared
 *     client_id "is being retired and will stop working during 2026".
 *   - https://forum.rclone.org/t/google-drive-and-google-photos-users-action-required/54005
 *     (2026-07-06) — Google will charge for shared client_id API requests;
 *     put your own client_id/secret in each remote and run
 *     `rclone config reconnect <remote>:` so rclone actually uses them.
 *   - Google APIs ToS: developer credentials must not be embedded in open
 *     source projects — this file embeds none.
 *
 * Remote resolution (per call, never at startup):
 *   explicit `remote` param > RCLONE_REMOTE env > `remote` field of
 *   ~/.config/google-workspace/.rclone-config.json > the single remote in
 *   the config > UserError listing the available remote names.
 *
 * Credentials (never on argv, never logged): only the remote section's
 * own client_id/client_secret in rclone.conf. The server injects nothing —
 * if the section leaves them blank, rclone defaults apply (its shared
 * client, retiring during 2026). Injecting a different client than the one
 * that issued the stored token breaks refresh with unauthorized_client
 * (verified live), so the legacy google-oauth-client.json is NOT read.
 *
 * Config file: RCLONE_CONFIG env > ~/.config/google-workspace/rclone.conf >
 * ~/.config/rclone/rclone.conf. Binary: RCLONE_BIN env >
 * ~/.local/bin/rclone > `rclone` on PATH.
 *
 * Stateless / ViteMCP: targets MCP revision 2026-07-28. There is no
 * `initialize` handshake and no `Mcp-Session-Id` — every request is
 * self-contained and carries its own protocol version and client capabilities.
 *
 * Tools (same names as the hand-rolled server):
 *   - upload    copyto a local file to <remote>:<remotePath>
 *   - list      ls a remote folder
 *   - download  copyto <remote>:<remotePath> to a local path
 *   - delete    deletefile one remote file
 *   - mkdir     mkdir one remote folder
 */
import { ViteMCP, UserError } from "@vitemcp/server";
import { z } from "zod";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { existsSync, readFileSync } from "node:fs";
import { homedir } from "node:os";
import { basename, join } from "node:path";

const execFileAsync = promisify(execFile);
const REMOTE_RE = /^[A-Za-z0-9_-]+$/;
const DEFAULT_REMOTE_JSON = () =>
  join(homedir(), ".config", "google-workspace", ".rclone-config.json");

export function rcloneConfigPath(env = process.env) {
  if (env.RCLONE_CONFIG?.trim()) return env.RCLONE_CONFIG.trim();
  const gw = join(homedir(), ".config", "google-workspace", "rclone.conf");
  if (existsSync(gw)) return gw;
  const std = join(homedir(), ".config", "rclone", "rclone.conf");
  return existsSync(std) ? std : gw;
}

export function rcloneBin(env = process.env) {
  if (env.RCLONE_BIN?.trim()) return env.RCLONE_BIN.trim();
  const local = join(homedir(), ".local", "bin", "rclone");
  return existsSync(local) ? local : "rclone";
}

/** Section (remote) names defined in an rclone.conf — names only, no values. */
export function loadRemotes(confPath = rcloneConfigPath()) {
  if (!existsSync(confPath)) return [];
  const names = [];
  for (const line of readFileSync(confPath, "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*\[([^\]]+)\]\s*$/);
    if (m) names.push(m[1].trim());
  }
  return names;
}

/** Default remote name from .rclone-config.json (`remote` or `defaultRemote`). */
export function loadDefaultRemote(configJsonPath = DEFAULT_REMOTE_JSON()) {
  try {
    const cfg = JSON.parse(readFileSync(configJsonPath, "utf8"));
    const v = cfg.remote || cfg.defaultRemote || "";
    return typeof v === "string" ? v.trim() : "";
  } catch {
    return "";
  }
}

export function resolveRemote(
  explicit,
  { confPath = rcloneConfigPath(), env = process.env, configJsonPath = DEFAULT_REMOTE_JSON() } = {},
) {
  const remotes = loadRemotes(confPath);
  const wanted =
    (typeof explicit === "string" && explicit.trim()) ||
    env.RCLONE_REMOTE?.trim() ||
    loadDefaultRemote(configJsonPath);
  if (wanted) {
    if (!REMOTE_RE.test(wanted)) {
      throw new UserError(
        `Invalid rclone remote "${wanted}": use letters, numbers, _ or -`,
      );
    }
    if (!remotes.length) {
      throw new UserError(
        `No rclone remotes found in ${confPath} — create one with: rclone config`,
      );
    }
    if (!remotes.includes(wanted)) {
      throw new UserError(
        `Unknown rclone remote "${wanted}" (available: ${remotes.join(", ")})`,
      );
    }
    return wanted;
  }
  if (remotes.length === 1) return remotes[0];
  if (remotes.length > 1) {
    throw new UserError(
      `Multiple rclone remotes available (${remotes.join(", ")}): pass the "remote" parameter or set RCLONE_REMOTE`,
    );
  }
  throw new UserError(
    `No rclone remotes found in ${confPath} — create one with: rclone config`,
  );
}

/** `<remote>:<path>` with leading slashes on path normalized away. */
export function buildRemoteTarget(remote, remotePath = "") {
  const p = String(remotePath || "").replace(/^\/+/, "");
  return p ? `${remote}:${p}` : `${remote}:`;
}

/** Pure argv builder: ["--config", confPath, operation, ...operands]. */
export function buildRcloneArgs({ confPath, operation, operands = [] }) {
  return ["--config", confPath, operation, ...operands];
}

export async function runRclone(
  args,
  {
    confPath = rcloneConfigPath(),
    remote,
    timeout = 120000,
    runner = execFileAsync,
    env = process.env,
  } = {},
) {
  const bin = rcloneBin(env);
  try {
    const { stdout } = await runner(bin, args, {
      timeout,
      maxBuffer: 10 * 1024 * 1024,
      env: { ...env },
    });
    return stdout ?? "";
  } catch (e) {
    if (e && e.code === "ENOENT") {
      throw new UserError(
        `rclone binary not found (${bin}): install rclone or set RCLONE_BIN`,
      );
    }
    const detail = String((e && e.stderr) || (e && e.message) || e).trim().slice(0, 500);
    throw new UserError(`rclone ${args[2]} failed for remote "${remote}": ${detail}`);
  }
}

const remoteParam = z
  .string()
  .regex(REMOTE_RE, "use letters, numbers, _ or -")
  .optional()
  .describe("rclone remote name (section in rclone.conf, e.g. gdrive). Default: RCLONE_REMOTE env, .rclone-config.json, or the single configured remote");

const server = new ViteMCP({ name: "google-apps-multi-workspace", version: "0.1.0" });

server.addTool({
  name: "upload",
  description:
    "Uploads a local file to Google Drive via rclone (copyto: destination is the exact remote file path). Credentials come from the remote's rclone.conf section.",
  parameters: z.object({
    srcPath: z.string().min(1).describe("Absolute local file path to upload"),
    remotePath: z
      .string()
      .optional()
      .describe("Remote destination file path (default: the file's basename at the remote root)"),
    remote: remoteParam,
  }),
  execute: async ({ srcPath, remotePath, remote }) => {
    const confPath = rcloneConfigPath();
    const resolved = resolveRemote(remote, { confPath });
    const dest = remotePath || basename(srcPath);
    const args = buildRcloneArgs({
      confPath,
      operation: "copyto",
      operands: [srcPath, buildRemoteTarget(resolved, dest)],
    });
    await runRclone(args, { confPath, remote: resolved, timeout: 300000 });
    return { content: [{ type: "text", text: `upload OK: ${srcPath} -> ${resolved}:${dest}` }] };
  },
});

server.addTool({
  name: "list",
  description:
    "Lists files in a Google Drive remote folder via rclone (ls). Read-only.",
  parameters: z.object({
    path: z.string().optional().describe("Remote folder path (default: root)"),
    remote: remoteParam,
  }),
  execute: async ({ path, remote }) => {
    const confPath = rcloneConfigPath();
    const resolved = resolveRemote(remote, { confPath });
    const folder = path || "";
    const args = buildRcloneArgs({
      confPath,
      operation: "ls",
      operands: [buildRemoteTarget(resolved, folder)],
    });
    const out = await runRclone(args, { confPath, remote: resolved });
    return {
      content: [{ type: "text", text: `list OK: ${resolved}:${folder}\n${out || "(empty)"}` }],
    };
  },
});

server.addTool({
  name: "download",
  description:
    "Downloads a file from Google Drive (copyto to the exact local path) via rclone.",
  parameters: z.object({
    remotePath: z.string().min(1).describe("Remote file path"),
    localPath: z
      .string()
      .optional()
      .describe("Local destination path (default: ~/Downloads/<basename>)"),
    remote: remoteParam,
  }),
  execute: async ({ remotePath, localPath, remote }) => {
    const confPath = rcloneConfigPath();
    const resolved = resolveRemote(remote, { confPath });
    const dest = localPath || join(homedir(), "Downloads", basename(remotePath));
    const args = buildRcloneArgs({
      confPath,
      operation: "copyto",
      operands: [buildRemoteTarget(resolved, remotePath), dest],
    });
    await runRclone(args, { confPath, remote: resolved, timeout: 300000 });
    return {
      content: [{ type: "text", text: `download OK: ${resolved}:${remotePath} -> ${dest}` }],
    };
  },
});

server.addTool({
  name: "delete",
  description:
    "Deletes one file from Google Drive via rclone (deletefile). Goes to trash by default (rclone Drive behavior).",
  parameters: z.object({
    remotePath: z.string().min(1).describe("Remote file path to delete"),
    remote: remoteParam,
  }),
  execute: async ({ remotePath, remote }) => {
    const confPath = rcloneConfigPath();
    const resolved = resolveRemote(remote, { confPath });
    const args = buildRcloneArgs({
      confPath,
      operation: "deletefile",
      operands: [buildRemoteTarget(resolved, remotePath)],
    });
    await runRclone(args, { confPath, remote: resolved });
    return { content: [{ type: "text", text: `delete OK: ${resolved}:${remotePath}` }] };
  },
});

server.addTool({
  name: "mkdir",
  description: "Creates a folder in Google Drive remote via rclone (mkdir).",
  parameters: z.object({
    remotePath: z.string().min(1).describe("Remote folder path to create"),
    remote: remoteParam,
  }),
  execute: async ({ remotePath, remote }) => {
    const confPath = rcloneConfigPath();
    const resolved = resolveRemote(remote, { confPath });
    const args = buildRcloneArgs({
      confPath,
      operation: "mkdir",
      operands: [buildRemoteTarget(resolved, remotePath)],
    });
    await runRclone(args, { confPath, remote: resolved });
    return { content: [{ type: "text", text: `mkdir OK: ${resolved}:${remotePath}` }] };
  },
});

export { server };

if (process.argv[1]?.endsWith("server.js")) {
  await server.start({ transportType: "stdio" });
}
