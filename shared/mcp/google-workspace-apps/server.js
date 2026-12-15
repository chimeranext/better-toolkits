#!/usr/bin/env node
/**
 * google-multi-workspace — local stateless ViteMCP server (stdio) over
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
 *
 * Gmail tools (Gmail API via ./gmail.js, scope gmail.modify):
 *   - gmail_profile         account address + message/thread totals
 *   - gmail_list_messages   search one page (q, maxResults, pageToken)
 *   - gmail_get_message     metadata headers, labels, size estimate
 *   - gmail_search_summary  bounded audit: count, sizes, per-sender rows
 *   - gmail_trash_messages  move explicit approved ids to Trash (no delete)
 *   - gmail_create_label    get-or-create a label by name (idempotent)
 *   - gmail_label_messages  apply a label to explicit ids, optionally archive
 *
 * Gmail credentials: one Desktop OAuth client file
 * (~/.config/google-workspace/google-oauth-client.json) and one refresh
 * token per account under ~/.config/google-workspace/gmail-tokens/,
 * created by gmail-auth.mjs. Unlike Drive, the token is issued under
 * that client, so refreshing with it is consistent. Setup is out of band;
 * a missing token fails per call with the setup command.
 */
import { ViteMCP, UserError } from "@vitemcp/server";
import { z } from "zod";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { existsSync, readFileSync } from "node:fs";
import { homedir } from "node:os";
import { basename, join } from "node:path";
import {
  createGmailClient,
  getProfile,
  listMessagesPage,
  getMessageMetadata,
  searchSummary,
  trashMessages,
  getOrCreateLabel,
  labelMessages,
} from "./gmail.js";

const execFileAsync = promisify(execFile);
const REMOTE_RE = /^[A-Za-z0-9_-]+$/;
const DEFAULT_REMOTE_JSON = () =>
  join(homedir(), ".config", "google-workspace", ".rclone-config.json");
const REMOTES_TOML = () =>
  join(homedir(), ".config", "google-workspace", "remotes.toml");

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

/**
 * Workspace alias map (multi-workspace selection layer, no secrets).
 * ~/.config/google-workspace/remotes.toml (flat):
 *   default = "personal"
 *   personal = "gdrive-personal"     # alias -> rclone remote section
 *   work = "gdrive-work"
 * Secrets/tokens stay ONLY in rclone.conf.
 */
export function loadWorkspaceRemotes(tomlPath = REMOTES_TOML()) {
  if (!existsSync(tomlPath)) return {};
  const out = {};
  for (const raw of readFileSync(tomlPath, "utf8").split(/\r?\n/)) {
    const m = raw.match(/^\s*([A-Za-z0-9_-]+)\s*=\s*"?([^"\n]+)"?\s*$/);
    if (m) out[m[1]] = m[2].trim();
  }
  return out;
}

export function resolveRemote(
  explicit,
  {
    confPath = rcloneConfigPath(),
    env = process.env,
    configJsonPath = DEFAULT_REMOTE_JSON(),
    remotesTomlPath = REMOTES_TOML(),
    workspace,
  } = {},
) {
  const remotes = loadRemotes(confPath);
  const aliases = loadWorkspaceRemotes(remotesTomlPath);
  const aliasNames = Object.keys(aliases).filter((k) => k !== "default");

  const pickAlias = (name) => {
    if (!name) return "";
    if (aliases[name]) return aliases[name];
    return "";
  };

  // explicit remote param wins as a real rclone remote name
  let wanted = (typeof explicit === "string" && explicit.trim()) || "";
  // workspace alias param maps to a remote name
  if (!wanted && typeof workspace === "string" && workspace.trim()) {
    const ws = workspace.trim();
    const mapped = pickAlias(ws);
    if (mapped) {
      wanted = mapped;
    } else if (remotes.includes(ws) || aliasNames.length === 0) {
      // allow passing a real remote name as workspace for convenience
      wanted = ws;
    } else {
      throw new UserError(
        `Unknown workspace "${ws}" (available workspaces: ${aliasNames.join(", ") || "none"}; rclone remotes: ${remotes.join(", ") || "none"})`,
      );
    }
  }
  if (!wanted) wanted = env.RCLONE_REMOTE?.trim() || "";
  if (!wanted) wanted = pickAlias(aliases.default) || (aliases.personal ? aliases.personal : "");
  if (!wanted) wanted = loadDefaultRemote(configJsonPath);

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
      const hint = aliasNames.length ? `; workspaces: ${aliasNames.join(", ")}` : "";
      throw new UserError(
        `Unknown rclone remote "${wanted}" (available: ${remotes.join(", ")}${hint})`,
      );
    }
    return wanted;
  }
  if (remotes.length === 1) return remotes[0];
  if (remotes.length > 1) {
    const hint = aliasNames.length ? ` Workspaces: ${aliasNames.join(", ")}.` : "";
    throw new UserError(
      `Multiple rclone remotes available (${remotes.join(", ")}).${hint} Pass "workspace" or "remote", or set RCLONE_REMOTE / remotes.toml default (personal).`,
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
  .describe("rclone remote name (section in rclone.conf, e.g. gdrive-personal). Prefer 'workspace' alias when using remotes.toml.");

const workspaceParam = z
  .string()
  .regex(REMOTE_RE, "use letters, numbers, _ or -")
  .optional()
  .describe("Workspace alias from ~/.config/google-workspace/remotes.toml (e.g. personal, work). Default: toml default (personal) / RCLONE_REMOTE / .rclone-config.json.");

const accountParam = z
  .string()
  .email()
  .optional()
  .describe("Gmail account email selecting the token file under ~/.config/google-workspace/gmail-tokens/. Default: GMAIL_TOKEN_JSON env, default.json, or the single stored token.");

function gmailResult(label, value) {
  return { content: [{ type: "text", text: `${label} OK\n${JSON.stringify(value, null, 2)}` }] };
}

const server = new ViteMCP({ name: "google-multi-workspace", version: "0.3.1" });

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
    workspace: workspaceParam,
  }),
  execute: async ({ srcPath, remotePath, remote, workspace }) => {
    const confPath = rcloneConfigPath();
    const resolved = resolveRemote(remote, { confPath, workspace });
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
    workspace: workspaceParam,
  }),
  execute: async ({ path, remote, workspace }) => {
    const confPath = rcloneConfigPath();
    const resolved = resolveRemote(remote, { confPath, workspace });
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
    workspace: workspaceParam,
  }),
  execute: async ({ remotePath, localPath, remote, workspace }) => {
    const confPath = rcloneConfigPath();
    const resolved = resolveRemote(remote, { confPath, workspace });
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
    workspace: workspaceParam,
  }),
  execute: async ({ remotePath, remote, workspace }) => {
    const confPath = rcloneConfigPath();
    const resolved = resolveRemote(remote, { confPath, workspace });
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
    workspace: workspaceParam,
  }),
  execute: async ({ remotePath, remote, workspace }) => {
    const confPath = rcloneConfigPath();
    const resolved = resolveRemote(remote, { confPath, workspace });
    const args = buildRcloneArgs({
      confPath,
      operation: "mkdir",
      operands: [buildRemoteTarget(resolved, remotePath)],
    });
    await runRclone(args, { confPath, remote: resolved });
    return { content: [{ type: "text", text: `mkdir OK: ${resolved}:${remotePath}` }] };
  },
});

server.addTool({
  name: "gmail_profile",
  description:
    "Returns the authorized Gmail account address and message/thread totals (users.getProfile). Read-only.",
  parameters: z.object({ account: accountParam }),
  execute: async ({ account }) => {
    const profile = await getProfile(createGmailClient({ account }));
    return gmailResult("gmail_profile", profile);
  },
});

server.addTool({
  name: "gmail_list_messages",
  description:
    "Lists one page of Gmail message ids for a search query (users.messages.list). Read-only. Query syntax matches the Gmail search box, e.g. 'is:unread larger:10M'.",
  parameters: z.object({
    q: z.string().optional().describe("Gmail search query (e.g. 'is:unread larger:10M')"),
    maxResults: z.number().int().min(1).max(500).optional().describe("Page size, 1-500 (default 100)"),
    pageToken: z.string().optional().describe("Paging token from a previous call"),
    account: accountParam,
  }),
  execute: async ({ q, maxResults, pageToken, account }) => {
    const page = await listMessagesPage(createGmailClient({ account }), { q, maxResults, pageToken });
    return gmailResult("gmail_list_messages", page);
  },
});

server.addTool({
  name: "gmail_get_message",
  description:
    "Returns metadata for one message: From/To/Subject/Date headers, labelIds, snippet, sizeEstimate (users.messages.get, format=metadata). Read-only.",
  parameters: z.object({
    id: z.string().min(1).describe("Message id from gmail_list_messages or gmail_search_summary"),
    account: accountParam,
  }),
  execute: async ({ id, account }) => {
    const message = await getMessageMetadata(createGmailClient({ account }), id);
    return gmailResult("gmail_get_message", message);
  },
});

server.addTool({
  name: "gmail_search_summary",
  description:
    "Bounded mailbox audit for a query: pages message ids up to maxMessages, fetches metadata, and returns count, total sizeEstimate bytes, per-sender counts/sizes, largest messages, and the id list for review. Read-only; byte totals are estimates. Calls are paced under the Gmail per-minute quota (6000 units/min/user; list=5, metadata get=20) with exponential backoff on quota errors, so large caps can take minutes.",
  parameters: z.object({
    q: z.string().optional().describe("Gmail search query (e.g. 'is:unread larger:5M', 'older_than:2y larger:5M')"),
    maxMessages: z.number().int().min(1).max(5000).optional().describe("How many messages to fetch at most (default 500, hard cap 5000)"),
    account: accountParam,
  }),
  execute: async ({ q, maxMessages, account }) => {
    const summary = await searchSummary(createGmailClient({ account }), { q, maxMessages });
    return gmailResult("gmail_search_summary", summary);
  },
});

server.addTool({
  name: "gmail_trash_messages",
  description:
    "Moves an explicit list of message ids to Trash (batchModify add TRASH, remove INBOX/SPAM, 1000 ids per batch). Takes ids only, never a query. Messages stay in Trash 30 days and can be restored; quota frees only after Trash is emptied. No permanent deletion.",
  parameters: z.object({
    ids: z
      .array(z.string().min(1))
      .min(1)
      .max(10000)
      .describe("Exact message ids to trash, as returned and approved from gmail_search_summary"),
    account: accountParam,
  }),
  execute: async ({ ids, account }) => {
    const out = await trashMessages(createGmailClient({ account }), ids);
    return gmailResult("gmail_trash_messages", out);
  },
});

server.addTool({
  name: "gmail_create_label",
  description:
    "Returns the label with the given name, creating it when missing (idempotent by name; case-insensitive match). Returns its label id for gmail_label_messages.",
  parameters: z.object({
    name: z.string().min(1).describe("Label display name, e.g. 'Facturas'"),
    account: accountParam,
  }),
  execute: async ({ name, account }) => {
    const label = await getOrCreateLabel(createGmailClient({ account }), { name });
    return gmailResult("gmail_create_label", label);
  },
});

server.addTool({
  name: "gmail_label_messages",
  description:
    "Applies one label to an explicit list of message ids (batchModify, 1000 ids per batch) and optionally removes INBOX (archive/relocate; messages stay in the account under the label). Takes ids only, never a query. Resolve the label with labelId, or with labelName (get-or-create by name).",
  parameters: z.object({
    ids: z
      .array(z.string().min(1))
      .min(1)
      .max(10000)
      .describe("Exact message ids to label, as returned and approved from gmail_search_summary"),
    labelId: z.string().min(1).optional().describe("Label id from gmail_create_label or gmail_list via listLabels"),
    labelName: z.string().min(1).optional().describe("Label display name; get-or-create when labelId is absent"),
    removeFromInbox: z.boolean().optional().describe("Also remove INBOX (archive/relocate). Default true"),
    account: accountParam,
  }),
  execute: async ({ ids, labelId, labelName, removeFromInbox, account }) => {
    const client = createGmailClient({ account });
    let resolvedId = labelId;
    if (!resolvedId && labelName) {
      resolvedId = (await getOrCreateLabel(client, { name: labelName })).id;
    }
    if (!resolvedId) {
      throw new UserError("pass labelId, or labelName to get-or-create the label");
    }
    const out = await labelMessages(client, { ids, labelId: resolvedId, removeFromInbox });
    return gmailResult("gmail_label_messages", out);
  },
});

export { server };

if (process.argv[1]?.endsWith("server.js")) {
  await server.start({ transportType: "stdio" });
}
