#!/usr/bin/env node
/**
 * notion-multi-workspace — custom local MCP server (stdio) for loss-less Notion extraction.
 *
 * Why this exists: the native Notion MCP (`https://mcp.notion.com/mcp`) renders
 * bookmark blocks as opaque `<unknown url="page#fragment">` pointers — the
 * destination URL is never exposed by any of its tools. This server talks to
 * the Notion REST API directly, where `bookmark.url` is verbatim.
 *
 * Auth: NOTION_API_KEY env (internal integration token, `ntn_…`) for the
 * default workspace. Multi-workspace credentials:
 * ~/.config/notion/credentials.toml holds one env var NAME per Notion
 * workspace (for example `vertivo = "NOTION_VERTIVO_API_KEY"`) plus a
 * `default` workspace name; token values live only in
 * ~/.agents/secrets.env. Resolution order: explicit `workspace`
 * param -> NOTION_API_KEY env -> credentials.toml default. The file is
 * flat key = "value" (no tables). A literal token in the TOML is
 * rejected. Integrations are per-workspace and an
 * owner must grant Content access to every page/database fetched (manual
 * Developer Portal step; see README). Secrets stay in env/secrets.env —
 * never in config JSON, chat, or logs.
 *
 * Stateless / ViteMCP: targets MCP revision 2026-07-28. There is no
 * `initialize` handshake and no `Mcp-Session-Id` — every request is
 * self-contained and carries its own protocol version and client capabilities.
 *
 * Tools:
 *  -   fetch_tree       recursive page/database → markdown pages + URL inventory
 *  -   query_database   flat rows (title + URL + properties) for one database
 */
import { ViteMCP, UserError } from "@vitemcp/server";
import { z } from "zod";
import { existsSync, readFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import {
  assertEnvNameReference,
  readSecretFromEnv,
  resolveEnvNameReference,
  secretsEnvFile,
} from "../lib/secrets-env.js";

const API = "https://api.notion.com/v1";
// Notion API 2025-09-03: databases are containers; rows live in a data source.
const VERSION = "2025-09-03";

/**
 * Multi-workspace credentials: ~/.config/notion/credentials.toml holds one
 * env var NAME per Notion workspace plus a `default` workspace name.
 * TOML values MUST be env var names (no literal secrets).
 * Resolution order: explicit `workspace` param -> NOTION_API_KEY env ->
 * ~/.agents/secrets.env (NOTION_API_KEY) -> credentials.toml default
 * (alias -> env var name -> process env/secrets.env).
 * Override paths with NOTION_CREDENTIALS_FILE / AGENTS_SECRETS_ENV_FILE.
 */
export function credentialsFile() {
  return (
    process.env.NOTION_CREDENTIALS_FILE ||
    join(homedir(), ".config", "notion", "credentials.toml")
  );
}

export function loadNotionCredentials(file = credentialsFile()) {
  if (!existsSync(file)) return {};
  const out = {};
  for (const raw of readFileSync(file, "utf8").split(/\r?\n/)) {
    const m = raw.match(/^\s*([A-Za-z0-9_-]+)\s*=\s*"?([^"\n]+)"?\s*$/);
    if (m) out[m[1]] = m[2].trim();
  }
  return out;
}

function notionSecret(name, context) {
  const value = readSecretFromEnv(name);
  if (!value) {
    throw new UserError(
      `${context} references ${name}, but it is not set in process env or ${secretsEnvFile()}`,
    );
  }
  return value;
}

export function resolveNotionKey(workspace) {
  const creds = loadNotionCredentials();
  const names = Object.keys(creds).filter((k) => k !== "default");
  if (workspace) {
    const ref = creds[workspace];
    if (!ref) {
      throw new UserError(
        `Unknown Notion workspace "${workspace}" (available: ${names.join(", ") || "none"})`,
      );
    }
    return resolveEnvNameReference(ref, `Notion workspace "${workspace}"`);
  }
  const direct = readSecretFromEnv("NOTION_API_KEY");
  if (direct) return direct;
  if (creds.default) {
    const alias = String(creds.default).trim();
    if (!creds[alias]) {
      throw new UserError(
        `Notion default workspace "${alias}" is not defined in ${credentialsFile()}`,
      );
    }
    return resolveEnvNameReference(creds[alias], `Notion default workspace "${alias}"`);
  }
  throw new UserError(
    `NOTION_API_KEY is not set in process env or ${secretsEnvFile()} and no default workspace exists in ${credentialsFile()}`,
  );
}

function token(workspace) {
  return resolveNotionKey(workspace);
}

/** Owner-action hint for missing content access. No endpoint can grant it. */
export function contentAccessHint(source = "") {
  const m = String(source).match(
    /integration_id["']?\s*:\s*["']([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})/i,
  );
  const url = m
    ? `https://app.notion.com/developers/connections/${m[1]}`
    : "https://app.notion.com/developers/connections";
  return (
    `Content access is not granted to this connection: a connection owner must add this page/database ` +
    `under Content access (${url} → Content access → Edit access) or via ••• → Add connections on the page. ` +
    `No API or CLI endpoint can grant it.`
  );
}

async function api(path, { method = "GET", body } = {}, fetchFn = fetch, workspace) {
  const res = await fetchFn(`${API}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${token(workspace)}`,
      "Notion-Version": VERSION,
      "Content-Type": "application/json",
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    const hint = res.status === 404 ? ` ${contentAccessHint(text)}` : "";
    throw new Error(`Notion API ${res.status} on ${path}: ${text.slice(0, 300)}${hint}`);
  }
  return res.json();
}

/** 32-hex id out of a notion.so URL or bare id (dashes optional). */
export function parseId(input) {
  const m = String(input).match(/([0-9a-f]{32})/i) || String(input).match(/([0-9a-f-]{36})/i);
  if (!m) throw new Error(`cannot parse a Notion id from: ${input}`);
  return m[1].replace(/-/g, "").toLowerCase();
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function paged(path, body, fetchFn, throttleMs, workspace) {
  const items = [];
  let cursor;
  do {
    await sleep(throttleMs);
    const data = await api(path, { method: "POST", body: { ...body, ...(cursor ? { start_cursor: cursor } : {}) } }, fetchFn, workspace);
    items.push(...(data.results ?? []));
    cursor = data.has_more ? data.next_cursor : undefined;
  } while (cursor);
  return items;
}

/** Blocks children uses GET + start_cursor query (unlike query/search POST). */
async function listChildren(blockId, fetchFn, throttleMs, workspace) {
  const items = [];
  let cursor;
  do {
    await sleep(throttleMs);
    const q = new URLSearchParams({ page_size: "100", ...(cursor ? { start_cursor: cursor } : {}) });
    const data = await api(`/blocks/${blockId}/children?${q}`, {}, fetchFn, workspace);
    items.push(...(data.results ?? []));
    cursor = data.has_more ? data.next_cursor : undefined;
  } while (cursor);
  return items;
}

/** First data source id of a retrieved database (2025-09-03 shape). */
export function firstDataSourceId(db) {
  const id = db?.data_sources?.[0]?.id;
  if (!id) throw new Error(`database ${db?.id ?? "(unknown)"} has no data sources to query`);
  return id;
}

async function resolveDataSourceId(dbId, fetchFn, throttleMs, workspace) {
  await sleep(throttleMs);
  const db = await api(`/databases/${dbId}`, {}, fetchFn, workspace);
  return firstDataSourceId(db);
}

async function queryDataSource(dsId, fetchFn, throttleMs, workspace) {
  return paged(`/data_sources/${dsId}/query`, { page_size: 100 }, fetchFn, throttleMs, workspace);
}

/**
 * Rows of a database via its first data source (2025-09-03).
 * Pass the already-retrieved `db` to skip the resolve call.
 */
export async function queryDb(dbId, fetchFn, throttleMs, workspace, db) {
  const dsId = db ? firstDataSourceId(db) : await resolveDataSourceId(dbId, fetchFn, throttleMs, workspace);
  return queryDataSource(dsId, fetchFn, throttleMs, workspace);
}

/** Rich text array → markdown, links verbatim, annotations preserved. */
export function richText(rich = []) {
  return rich
    .map((r) => {
      let t = r.plain_text ?? r.text?.content ?? "";
      const href = r.href ?? r.text?.link?.url;
      if (r.annotations?.code) t = `\`${t}\``;
      if (r.annotations?.bold) t = `**${t}**`;
      if (r.annotations?.italic) t = `_${t}_`;
      if (r.annotations?.strikethrough) t = `~~${t}~~`;
      if (href) t = `[${t}](${href})`;
      return t;
    })
    .join("");
}

function pageTitle(page) {
  const props = page?.properties ?? {};
  for (const p of Object.values(props)) {
    if (p?.type === "title" && p.title?.length) return richText(p.title);
  }
  return page?.id ?? "untitled";
}

const pageUrl = (id) => `https://app.notion.com/${id.replace(/(.{8})(.{4})(.{4})(.{4})(.{12})/, "$1$2$3$4$5").replace(/-/g, "")}`;

/**
 * Render one block. Returns {md, descend: [{id, kind}]} — child pages /
 * databases the caller recurses into when depth allows.
 */
export function renderBlock(b) {
  const t = b.type;
  const descend = [];
  const rt = (key) => richText(b[key]?.rich_text ?? []);
  switch (t) {
    case "paragraph": return { md: rt("paragraph"), descend };
    case "heading_1": return { md: `# ${rt("heading_1")}`, descend };
    case "heading_2": return { md: `## ${rt("heading_2")}`, descend };
    case "heading_3": return { md: `### ${rt("heading_3")}`, descend };
    case "bulleted_list_item": return { md: `- ${rt("bulleted_list_item")}`, descend };
    case "numbered_list_item": return { md: `1. ${rt("numbered_list_item")}`, descend };
    case "to_do": return { md: `- [${b.to_do?.checked ? "x" : " "}] ${rt("to_do")}`, descend };
    case "toggleable_heading_1": return { md: `# ${rt("toggleable_heading_1")}`, descend };
    case "toggleable_heading_2": return { md: `## ${rt("toggleable_heading_2")}`, descend };
    case "toggleable_heading_3": return { md: `### ${rt("toggleable_heading_3")}`, descend };
    case "quote": return { md: `> ${rt("quote")}`, descend };
    case "callout": return { md: `> ${b.callout?.icon?.emoji ? b.callout.icon.emoji + " " : ""}${rt("callout")}`, descend };
    case "code": return { md: `\`\`\`${b.code?.language ?? ""}\n${rt("code")}\n\`\`\``, descend };
    case "divider": return { md: "---", descend };
    // THE fix vs native MCP: bookmark destination verbatim, never a bare fragment.
    case "bookmark": {
      const url = b.bookmark?.url ?? "";
      const cap = richText(b.bookmark?.caption ?? []) || url;
      return { md: `[${cap}](${url})`, descend };
    }
    case "embed": return { md: `[embed](${b.embed?.url ?? ""})`, descend };
    case "video": {
      const v = b.video ?? {};
      const url = v.type === "external" ? v.external?.url : `(${v.type} file — fetch a fresh signed URL via files API; expires)`;
      return { md: `[video](${url})`, descend };
    }
    case "image": {
      const im = b.image ?? {};
      const url = im.type === "external" ? im.external?.url : (im.file?.url ?? "");
      const cap = richText(im.caption ?? []) || "image";
      return { md: `![${cap}](${url})${im.type === "file" ? " <!-- signed URL, expires ~1h -->" : ""}`, descend };
    }
    case "file":
    case "pdf": {
      const f = b[t] ?? {};
      const url = f.type === "external" ? f.external?.url : (f.file?.url ?? "");
      return { md: `[${f.name ?? t}](${url})${f.type === "file" ? " <!-- signed URL, expires ~1h -->" : ""}`, descend };
    }
    case "link_preview": return { md: `[${b.link_preview?.url ?? ""}](${b.link_preview?.url ?? ""})`, descend };
    case "child_page":
      descend.push({ id: b.id, kind: "page" });
      return { md: `[[child page: ${b.child_page?.title ?? b.id}]]`, descend };
    case "child_database":
      descend.push({ id: b.id, kind: "database" });
      return { md: `[[child database: ${b.child_database?.title ?? b.id}]]`, descend };
    case "link_to_page": {
      const ref = b.link_to_page?.page_id ?? b.link_to_page?.database_id ?? "";
      return { md: `[→ ${ref}](${ref ? pageUrl(ref) : ""})`, descend };
    }
    case "table": return { md: `<!-- table ${b.id}: rows fetched as children -->`, descend: [{ id: b.id, kind: "children" }] };
    case "table_row": return { md: `| ${(b.table_row?.cells ?? []).map((c) => richText(c).replace(/\|/g, "\\|")).join(" | ")} |`, descend };
    case "column_list":
    case "column":
      return { md: "", descend: [{ id: b.id, kind: "children" }] };
    default:
      if (b.has_children) descend.push({ id: b.id, kind: "children" });
      return { md: `<!-- unsupported block: ${t} (${b.id}) -->`, descend };
  }
}

export async function fetchTree(rootInput, { maxDepth = 4, maxPages = 300, fetchFn = fetch, throttleMs = 350, workspace } = {}) {
  const rootId = parseId(rootInput);
  const pages = [];
  const seen = new Set();
  const queue = [{ id: rootId, kind: "page-or-db", depth: 0 }];

  // Root may be a database: probe both, prefer page then database.
  async function kindOf(id) {
    let probeErrors = "";
    await sleep(throttleMs);
    const pg = await api(`/pages/${id}`, {}, fetchFn, workspace).catch((e) => {
      probeErrors += ` ${e?.message ?? e}`;
      return null;
    });
    if (pg?.object === "page") return { kind: "page", page: pg };
    await sleep(throttleMs);
    const db = await api(`/databases/${id}`, {}, fetchFn, workspace).catch((e) => {
      probeErrors += ` ${e?.message ?? e}`;
      return null;
    });
    if (db?.object === "database") return { kind: "database", db };
    throw new Error(`id ${id} is neither an accessible page nor database. ${contentAccessHint(probeErrors)}`);
  }

  async function fetchPage(id, depth) {
    await sleep(throttleMs);
    const page = await api(`/pages/${id}`, {}, fetchFn, workspace);
    const title = pageTitle(page);
    const lines = [`# ${title}`, ``, `> source: ${pageUrl(id)}`, ``];
    const blocks = await listChildren(id, fetchFn, throttleMs, workspace);
    for (const b of blocks) {
      const { md, descend } = renderBlock(b);
      if (md) lines.push(md, ``);
      for (const d of descend) {
        if (d.kind === "children") {
          // inline children (toggles, columns, tables): splice their render here
          if (depth + 1 <= maxDepth) {
            const sub = await listChildren(d.id, fetchFn, throttleMs, workspace);
            for (const sb of sub) {
              const r = renderBlock(sb);
              if (r.md) lines.push(r.md, ``);
              for (const dd of r.descend) queue.push({ ...dd, depth: depth + 1 });
            }
          }
        } else queue.push({ ...d, depth: depth + 1 });
      }
    }
    pages.push({ id, title, url: pageUrl(id), markdown: lines.join("\n").trimEnd() });
  }

  async function fetchDatabase(id, depth) {
    await sleep(throttleMs);
    const db = await api(`/databases/${id}`, {}, fetchFn, workspace);
    const title = richText(db.title ?? []);
    const rows = await queryDb(id, fetchFn, throttleMs, workspace, db);
    const lines = [`# ${title || "database"}`, ``, `> source: ${pageUrl(id)} · rows: ${rows.length}`, ``];
    for (const r of rows) {
      const t = pageTitle(r);
      lines.push(`- [${t}](${pageUrl(r.id)})`);
      if (depth + 1 <= maxDepth) queue.push({ id: r.id, kind: "page", depth: depth + 1 });
    }
    pages.push({ id, title: title || "database", url: pageUrl(id), markdown: lines.join("\n") });
  }

  const root = await kindOf(rootId);
  queue.shift();
  if (root.kind === "page") {
    seen.add(rootId);
    await fetchPage(rootId, 0);
    // enqueue discovered children collected during fetchPage via shared queue trick:
  } else {
    seen.add(rootId);
    await fetchDatabase(rootId, 0);
  }

  // Additional use case (2026-12-22): a queued id can be a BLOCK (for example a
  // toggle reached through another toggle), not a page nor a database. Splicing
  // its children inline keeps the working page/database paths unchanged and
  // avoids the Notion 400 from requesting /pages/<block-id>.
  async function spliceBlock(blockId, depth) {
    if (depth > maxDepth) return;
    const sub = await listChildren(blockId, fetchFn, throttleMs, workspace);
    const lines = [`# block ${blockId}`, ``, `> block: ${blockId}`, ``];
    for (const sb of sub) {
      const r = renderBlock(sb);
      if (r.md) lines.push(r.md, "");
      for (const dd of r.descend) queue.push({ ...dd, depth: depth + 1 });
    }
    pages.push({
      id: blockId,
      title: `block ${blockId}`,
      url: pageUrl(blockId),
      markdown: lines.join("\n").trimEnd(),
    });
  }

  // fetchPage/fetchDatabase push to `queue` via closure — drain it:
  while (queue.length && pages.length < maxPages) {
    const next = queue.shift();
    const nid = next.id.replace(/-/g, "");
    if (seen.has(nid)) continue;
    seen.add(nid);
    if (next.depth > maxDepth) continue;
    if (next.kind === "database") {
      await fetchDatabase(nid, next.depth);
    } else if (next.kind === "children") {
      await spliceBlock(nid, next.depth);
    } else {
      const k = await kindOf(nid).catch(() => null);
      if (k?.kind === "database") await fetchDatabase(nid, next.depth);
      else if (k?.kind === "page") await fetchPage(nid, next.depth);
      else await spliceBlock(nid, next.depth);
    }
  }
  return { root: { id: rootId, url: pageUrl(rootId) }, pages, truncated: queue.length > 0 };
}

// NOTE: fetchPage/fetchDatabase push discovered children into the drain queue
// via closure. They reference `queue` declared above — kept as module pattern
// (single-flight per call since state is per-invocation).

const server = new ViteMCP({ name: "notion-multi-workspace", version: "0.3.0" });

server.addTool({
  name: "fetch_tree",
  description:
    "Recursively fetch a Notion page or database with VERBATIM bookmark/video/file URLs (fixes the native Notion MCP blind spot). Returns markdown per page plus inventory. Needs NOTION_API_KEY or a credentials.toml workspace whose connection owner granted Content access to those pages (manual Developer Portal step; a 404 error names the exact grant URL).",
  parameters: z.object({
    root: z.string().describe("Page/database URL or id (32-hex with or without dashes)"),
    max_depth: z.number().int().min(0).max(6).default(4),
    max_pages: z.number().int().min(1).max(500).default(300),
    workspace: z.string().optional().describe("Notion workspace alias from ~/.config/notion/credentials.toml (default: NOTION_API_KEY env or toml default)"),
  }),
  execute: async ({ root, max_depth, max_pages, workspace }) => {
    const tree = await fetchTree(root, { maxDepth: max_depth, maxPages: max_pages, workspace });
    return {
      content: [{ type: "text", text: JSON.stringify({ pages: tree.pages.length, truncated: tree.truncated, inventory: tree.pages.map((p) => ({ title: p.title, url: p.url })) }, null, 2) + "\n\n" + tree.pages.map((p) => `--- PAGE ${p.url} ---\n${p.markdown}`).join("\n\n") }],
    };
  },
});

server.addTool({
  name: "query_database",
  description: "Flat rows (title + URL + raw properties) for one Notion database. No recursion. Multi-source databases return only the first data source (order returned by retrieve database).",
  parameters: z.object({
    database: z.string().describe("Database URL or id"),
    workspace: z.string().optional().describe("Notion workspace alias from ~/.config/notion/credentials.toml (default: NOTION_API_KEY env or toml default)"),
  }),
  execute: async ({ database, workspace }) => {
    const id = parseId(database);
    const rows = await queryDb(id, fetch, 350, workspace);
    const out = rows.map((r) => ({ title: pageTitle(r), url: pageUrl(r.id), properties: r.properties ?? {} }));
    return { content: [{ type: "text", text: JSON.stringify(out, null, 2) }] };
  },
});

if (process.argv[1]?.endsWith("server.js")) {
  await server.start({ transportType: "stdio" });
}
