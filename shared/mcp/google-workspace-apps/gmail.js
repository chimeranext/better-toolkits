/**
 * Gmail API layer for google-multi-workspace.
 *
 * Invariant (BDD): given a mailbox over quota, when an agent audits by
 * size and sender without deleting anything, then only the exact message
 * ids of owner-approved batches move to Trash and the count before/after
 * is verifiable.
 *
 * Safety model:
 * - OAuth scope is gmail.modify (read/search metadata + label changes).
 * - No permanent deletion is exposed. Trash is reversible for 30 days;
 *   quota frees only after the owner empties Trash in the Gmail UI.
 * - Credentials live outside the repo: the Desktop OAuth client in
 *   ~/.config/google-workspace/google-oauth-client.json and one refresh
 *   token file per account under ~/.config/google-workspace/gmail-tokens/.
 *   Error text names paths and fixes, never credential values.
 * - Operations take a structural `client` so tests inject a fake client.
 *   No network call runs at import time.
 */
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { google } from "googleapis";
import { UserError } from "@vitemcp/server";

export const GMAIL_SCOPE = "https://www.googleapis.com/auth/gmail.modify";
export const METADATA_HEADERS = ["From", "To", "Subject", "Date"];
export const BATCH_LIMIT = 1000;
export const MAX_PAGE_RESULTS = 500;
export const HARD_MAX_MESSAGES = 5000;
export const UNKNOWN_SENDER = "(unknown)";

/**
 * Gmail API quota units (developers.google.com/gmail/api/reference/quota):
 * per-minute-per-user limit is 6,000 units. messages.list=5, messages.get
 * with format=metadata=20, messages.batchModify=50 per call, getProfile=1.
 */
export const QUOTA_COSTS = { list: 5, getMetadata: 20, batchModify: 50, profile: 1, labelsList: 1, labelsCreate: 5 };
export const QUOTA_UNITS_PER_MINUTE = 6000;
const realSleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export function isQuotaError(e) {
  const status = e?.response?.status ?? e?.status ?? e?.code;
  const message = String(e?.response?.data?.error?.message || e?.message || "");
  if (Number(status) === 429) return true;
  return Number(status) === 403 && /quota|rate.?limit|too many requests/i.test(message);
}

/**
 * Truncated exponential backoff for quota errors only (per Google quota
 * guidance): wait min(2^n seconds + up to 1s jitter, 32s), then retry.
 * Non-quota errors throw immediately.
 */
export async function withQuotaRetry(fn, { maxAttempts = 6, sleep = realSleep, random = Math.random } = {}) {
  let attempt = 0;
  for (;;) {
    try {
      return await fn();
    } catch (e) {
      attempt += 1;
      if (!isQuotaError(e) || attempt >= maxAttempts) throw e;
      const backoff = Math.min(1000 * 2 ** (attempt - 1) + Math.floor(random() * 1000), 32000);
      await sleep(backoff);
    }
  }
}

/**
 * Minute-window quota pacing: charge `cost` units before a call; when the
 * next call would cross the per-minute limit, sleep until the window
 * resets instead of spending a failed call against the quota.
 */
export function createMinuteQuotaBudget({
  limitPerMinute = QUOTA_UNITS_PER_MINUTE,
  nowFn = Date.now,
  sleepFn = realSleep,
} = {}) {
  let windowStart = nowFn();
  let used = 0;
  return {
    async acquire(cost) {
      for (;;) {
        const now = nowFn();
        if (now - windowStart >= 60000) {
          windowStart = now;
          used = 0;
        }
        if (used + cost <= limitPerMinute || (cost >= limitPerMinute && used === 0)) {
          used += cost;
          return;
        }
        await sleepFn(windowStart + 60000 - now + 250);
      }
    },
    snapshot() {
      return { used, windowStart, limitPerMinute };
    },
  };
}

const CONFIG_DIR = () => join(homedir(), ".config", "google-workspace");

export function oauthClientPath(env = process.env, existsFn = existsSync) {
  if (env.GOOGLE_OAUTH_CLIENT_JSON?.trim()) return env.GOOGLE_OAUTH_CLIENT_JSON.trim();
  // A dedicated Gmail client (issued the Gmail tokens) wins over the
  // legacy Drive client file: refreshing with a different client than
  // the token issuer fails with unauthorized_client.
  const gmailClient = join(CONFIG_DIR(), "gmail-oauth-client.json");
  if (existsFn(gmailClient)) return gmailClient;
  return join(CONFIG_DIR(), "google-oauth-client.json");
}

export function gmailTokensDir(env = process.env, override) {
  if (override?.trim()) return override.trim();
  if (env.GMAIL_TOKENS_DIR?.trim()) return env.GMAIL_TOKENS_DIR.trim();
  return join(CONFIG_DIR(), "gmail-tokens");
}

/**
 * Token file resolution order:
 *   GMAIL_TOKEN_JSON env > gmail-tokens/<account>.json > default.json
 *   > the single *.json in the tokens dir > default.json (expected path).
 */
export function resolveGmailTokenPath({ account, env = process.env, tokensDir } = {}) {
  const dir = gmailTokensDir(env, tokensDir);
  if (env.GMAIL_TOKEN_JSON?.trim()) return env.GMAIL_TOKEN_JSON.trim();
  const acct = typeof account === "string" ? account.trim().toLowerCase() : "";
  if (acct) return join(dir, `${acct}.json`);
  const def = join(dir, "default.json");
  if (existsSync(def)) return def;
  if (existsSync(dir)) {
    const files = readdirSync(dir).filter((f) => f.endsWith(".json"));
    if (files.length === 1) return join(dir, files[0]);
  }
  return def;
}

/** Parse the Desktop-client JSON shape `{installed:{client_id,client_secret}}`. */
export function parseOAuthClient(raw, sourcePath = "oauth client file") {
  let obj = raw;
  if (typeof raw === "string") {
    try {
      obj = JSON.parse(raw);
    } catch {
      throw new UserError(`OAuth client file ${sourcePath} is not valid JSON — recreate it as a Desktop-app OAuth client download`);
    }
  }
  const inner = obj?.installed || obj?.web || obj || {};
  const clientId = typeof inner.client_id === "string" ? inner.client_id.trim() : "";
  const clientSecret = typeof inner.client_secret === "string" ? inner.client_secret.trim() : "";
  if (!clientId || !clientSecret) {
    throw new UserError(
      `OAuth client file ${sourcePath} has no client_id/client_secret — create a Desktop-app OAuth client in Google Cloud (with the Gmail API enabled) and save its JSON there`,
    );
  }
  return { clientId, clientSecret };
}

export function loadOAuthClient({ env = process.env, clientPath } = {}) {
  const path = clientPath || oauthClientPath(env);
  if (!existsSync(path)) {
    throw new UserError(
      `OAuth client file not found: ${path} — create a Desktop-app OAuth client (Gmail API enabled on its project) and save it there, or set GOOGLE_OAUTH_CLIENT_JSON`,
    );
  }
  return parseOAuthClient(readFileSync(path, "utf8"), path);
}

export function loadGmailToken({ account, env = process.env, tokensDir } = {}) {
  const path = resolveGmailTokenPath({ account, env, tokensDir });
  if (!existsSync(path)) {
    throw new UserError(
      `Gmail token not found: ${path} — run: node gmail-auth.mjs${account ? ` --expect ${account}` : ""} and complete consent in your normal browser`,
    );
  }
  let token;
  try {
    token = JSON.parse(readFileSync(path, "utf8"));
  } catch {
    throw new UserError(`Gmail token file ${path} is not valid JSON — re-run gmail-auth.mjs to create it`);
  }
  if (!token || typeof token.refresh_token !== "string" || !token.refresh_token.trim()) {
    throw new UserError(
      `Gmail token file ${path} has no refresh_token — re-run gmail-auth.mjs (it requests prompt=consent, which issues a fresh refresh token)`,
    );
  }
  return { path, token };
}

/** Build a real Gmail client. `googleLib` is injectable for tests. */
export function createGmailClient({ account, env = process.env, tokensDir, clientPath, googleLib = google } = {}) {
  const { clientId, clientSecret } = loadOAuthClient({ env, clientPath });
  const { token } = loadGmailToken({ account, env, tokensDir });
  const oauth2 = new googleLib.auth.OAuth2(clientId, clientSecret);
  oauth2.setCredentials({ refresh_token: token.refresh_token });
  return googleLib.gmail({ version: "v1", auth: oauth2 });
}

export function toUserError(op, e) {
  if (e instanceof UserError) return e;
  const detail =
    String(
      e?.response?.data?.error?.message ||
        e?.message ||
        e ||
        "unknown error",
    )
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 300);
  return new UserError(`Gmail ${op} failed: ${detail}`);
}

/** Sender key: address inside <...> when present, else the trimmed header. */
export function extractSender(fromHeader) {
  if (typeof fromHeader !== "string" || !fromHeader.trim()) return UNKNOWN_SENDER;
  const bracket = fromHeader.match(/<([^>]+)>/);
  const raw = (bracket ? bracket[1] : fromHeader).trim().toLowerCase();
  return raw || UNKNOWN_SENDER;
}

/** Normalize a messages.get (format=metadata) payload into a stable entry. */
export function normalizeMessage(msg) {
  const headers = {};
  for (const h of msg?.payload?.headers || []) {
    const name = String(h?.name || "").trim();
    if (name && headers[name] === undefined) headers[name] = String(h?.value ?? "");
  }
  const pick = (...names) => {
    for (const n of names) {
      const hit = Object.keys(headers).find((k) => k.toLowerCase() === n.toLowerCase());
      if (hit) return headers[hit];
    }
    return "";
  };
  return {
    id: msg?.id ?? "",
    threadId: msg?.threadId ?? "",
    sizeEstimate: Number(msg?.sizeEstimate) || 0,
    labelIds: Array.isArray(msg?.labelIds) ? msg.labelIds : [],
    snippet: msg?.snippet ?? "",
    headers: {
      From: pick("From"),
      To: pick("To"),
      Subject: pick("Subject"),
      Date: pick("Date"),
    },
  };
}

/** Pure reduction: count, total size, per-sender totals, largest first. */
export function summarizeMessages(entries) {
  const bySender = new Map();
  let totalSizeBytes = 0;
  for (const e of entries) {
    totalSizeBytes += e.sizeEstimate || 0;
    const sender = extractSender(e.headers?.From);
    const row = bySender.get(sender) || { sender, count: 0, sizeBytes: 0 };
    row.count += 1;
    row.sizeBytes += e.sizeEstimate || 0;
    bySender.set(sender, row);
  }
  const largest = [...entries]
    .sort((a, b) => (b.sizeEstimate || 0) - (a.sizeEstimate || 0))
    .slice(0, 10)
    .map((e) => ({
      id: e.id,
      sizeEstimate: e.sizeEstimate || 0,
      from: e.headers?.From ?? "",
      subject: e.headers?.Subject ?? "",
      date: e.headers?.Date ?? "",
    }));
  return {
    count: entries.length,
    totalSizeBytes,
    bySender: [...bySender.values()].sort(
      (a, b) => b.sizeBytes - a.sizeBytes || b.count - a.count,
    ),
    largest,
  };
}

export function chunkIds(ids, size = BATCH_LIMIT) {
  const step = Math.max(1, Math.floor(size) || BATCH_LIMIT);
  const out = [];
  for (let i = 0; i < ids.length; i += step) out.push(ids.slice(i, i + step));
  return out;
}

/** Pure request bodies for one trash call per chunk (add TRASH, drop inbox). */
export function buildTrashBatches(ids) {
  return chunkIds(ids).map((chunk) => ({
    ids: chunk,
    addLabelIds: ["TRASH"],
    removeLabelIds: ["INBOX", "SPAM"],
  }));
}

async function mapWithConcurrency(items, limit, fn) {
  const out = new Array(items.length);
  let next = 0;
  const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (next < items.length) {
      const i = next++;
      out[i] = await fn(items[i], i);
    }
  });
  await Promise.all(workers);
  return out;
}

export async function getProfile(client) {
  try {
    const res = await withQuotaRetry(() => client.users.getProfile({ userId: "me" }));
    const d = res?.data || {};
    return {
      emailAddress: d.emailAddress ?? "",
      messagesTotal: d.messagesTotal ?? null,
      threadsTotal: d.threadsTotal ?? null,
      historyId: d.historyId ?? null,
    };
  } catch (e) {
    throw toUserError("getProfile", e);
  }
}

export async function listMessagesPage(client, { q, maxResults = 100, pageToken } = {}) {
  const capped = Math.min(MAX_PAGE_RESULTS, Math.max(1, Math.floor(maxResults) || 100));
  try {
    const res = await withQuotaRetry(() =>
      client.users.messages.list({
        userId: "me",
        q: q || undefined,
        maxResults: capped,
        pageToken: pageToken || undefined,
      }),
    );
    const d = res?.data || {};
    return {
      messages: Array.isArray(d.messages) ? d.messages : [],
      resultSizeEstimate: d.resultSizeEstimate ?? null,
      nextPageToken: d.nextPageToken ?? null,
    };
  } catch (e) {
    throw toUserError("messages.list", e);
  }
}

export async function getMessageMetadata(client, id) {
  try {
    const res = await withQuotaRetry(() =>
      client.users.messages.get({
        userId: "me",
        id,
        format: "metadata",
        metadataHeaders: METADATA_HEADERS,
      }),
    );
    return normalizeMessage(res?.data || {});
  } catch (e) {
    throw toUserError(`messages.get ${id}`, e);
  }
}

/**
 * Bounded audit: page ids for `q`, fetch metadata, reduce to a summary.
 * `truncated` is true when the cap stopped the scan while more pages
 * existed. Byte totals are API size estimates.
 */
export async function searchSummary(
  client,
  { q, maxMessages = 500, budget, concurrency = 3 } = {},
) {
  const requested = Math.floor(maxMessages) || 500;
  if (requested < 1) throw new UserError("maxMessages must be at least 1");
  const cap = Math.min(requested, HARD_MAX_MESSAGES);
  const quota = budget || createMinuteQuotaBudget();
  const ids = [];
  let pageToken;
  let truncated = false;
  let lastEstimate = null;
  for (;;) {
    const remaining = cap - ids.length;
    if (remaining <= 0) {
      truncated = pageToken !== undefined;
      break;
    }
    await quota.acquire(QUOTA_COSTS.list);
    const page = await listMessagesPage(client, {
      q,
      maxResults: Math.min(MAX_PAGE_RESULTS, remaining),
      pageToken,
    });
    lastEstimate = page.resultSizeEstimate;
    for (const m of page.messages) ids.push(m.id);
    if (!page.nextPageToken || page.messages.length === 0) break;
    pageToken = page.nextPageToken;
    if (ids.length >= cap) {
      truncated = true;
      break;
    }
  }
  const width = Math.max(1, Math.min(10, Math.floor(concurrency) || 3));
  const entries = await mapWithConcurrency(ids, width, async (id) => {
    await quota.acquire(QUOTA_COSTS.getMetadata);
    return getMessageMetadata(client, id);
  });
  return {
    query: q || "",
    resultSizeEstimate: lastEstimate,
    truncated,
    ids,
    ...summarizeMessages(entries),
  };
}

/** Move explicit ids to Trash. Never permanent deletion. */
export async function trashMessages(client, ids) {
  if (!Array.isArray(ids) || ids.length === 0) {
    throw new UserError("ids must be a non-empty array of message ids");
  }
  const unique = [...new Set(ids.map((v) => String(v).trim()).filter(Boolean))];
  if (unique.length === 0) throw new UserError("ids must contain at least one non-empty message id");
  const batches = buildTrashBatches(unique);
  try {
    if (typeof client.users.messages.batchModify === "function") {
      for (const body of batches) {
        await withQuotaRetry(() =>
          client.users.messages.batchModify({ userId: "me", requestBody: body }),
        );
      }
    } else {
      for (const id of unique) {
        await withQuotaRetry(() => client.users.messages.trash({ userId: "me", id }));
      }
    }
  } catch (e) {
    throw toUserError("trashMessages", e);
  }
  return { trashed: unique.length, batches: batches.length };
}

/** Pure request bodies to add one label, optionally removing INBOX (relocate). */
export function buildLabelBatches(ids, labelId, { removeFromInbox = true } = {}) {
  return chunkIds(ids).map((chunk) => ({
    ids: chunk,
    addLabelIds: [labelId],
    removeLabelIds: removeFromInbox ? ["INBOX"] : [],
  }));
}

export async function listLabels(client) {
  try {
    const res = await withQuotaRetry(() => client.users.labels.list({ userId: "me" }));
    const labels = res?.data?.labels || [];
    return labels.map((l) => ({ id: l.id ?? "", name: l.name ?? "", type: l.type ?? null }));
  } catch (e) {
    throw toUserError("labels.list", e);
  }
}

export async function createLabel(client, { name } = {}) {
  const clean = typeof name === "string" ? name.trim() : "";
  if (!clean) throw new UserError("label name must be a non-empty string");
  try {
    const res = await withQuotaRetry(() =>
      client.users.labels.create({
        userId: "me",
        requestBody: { name: clean, labelListVisibility: "labelShow", messageListVisibility: "show" },
      }),
    );
    const d = res?.data || {};
    return { id: d.id ?? "", name: d.name ?? clean, created: true };
  } catch (e) {
    throw toUserError("labels.create", e);
  }
}

/** Find a label by name (case-insensitive) or create it. Idempotent by name. */
export async function getOrCreateLabel(client, { name } = {}) {
  const clean = typeof name === "string" ? name.trim() : "";
  if (!clean) throw new UserError("label name must be a non-empty string");
  const labels = await listLabels(client);
  const found = labels.find((l) => l.name.toLowerCase() === clean.toLowerCase());
  if (found) return { id: found.id, name: found.name, created: false };
  return createLabel(client, { name: clean });
}

/** Apply one label to explicit ids (batchModify), optionally removing INBOX. */
export async function labelMessages(client, { ids, labelId, removeFromInbox = true } = {}) {
  if (!Array.isArray(ids) || ids.length === 0) {
    throw new UserError("ids must be a non-empty array of message ids");
  }
  const lid = typeof labelId === "string" ? labelId.trim() : "";
  if (!lid) throw new UserError("labelId must be a non-empty string");
  if (typeof client.users.messages.batchModify !== "function") {
    throw new UserError("labelMessages requires batchModify support in the Gmail client");
  }
  const unique = [...new Set(ids.map((v) => String(v).trim()).filter(Boolean))];
  if (unique.length === 0) throw new UserError("ids must contain at least one non-empty message id");
  const batches = buildLabelBatches(unique, lid, { removeFromInbox });
  try {
    for (const body of batches) {
      await withQuotaRetry(() =>
        client.users.messages.batchModify({ userId: "me", requestBody: body }),
      );
    }
  } catch (e) {
    throw toUserError("labelMessages", e);
  }
  return { labeled: unique.length, batches: batches.length, labelId: lid, removedFromInbox: !!removeFromInbox };
}
