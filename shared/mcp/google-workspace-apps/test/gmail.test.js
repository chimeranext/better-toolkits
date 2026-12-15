/** gmail tests — run with: node --test test/ (no network, no real token) */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  extractSender,
  summarizeMessages,
  chunkIds,
  buildTrashBatches,
  normalizeMessage,
  resolveGmailTokenPath,
  parseOAuthClient,
  loadGmailToken,
  searchSummary,
  trashMessages,
  isQuotaError,
  withQuotaRetry,
  createMinuteQuotaBudget,
  QUOTA_COSTS,
  buildLabelBatches,
  getOrCreateLabel,
  createLabel,
  labelMessages,
  oauthClientPath,
} from "../gmail.js";

const TOKENS = join(tmpdir(), "google-gmail-test-tokens");
const DUMMY_SECRET = "dummy-secret-should-not-leak";
const DUMMY_TOKEN = "dummy-refresh-token";

function fakeClient({ pages = [], messages = {}, labels = [] } = {}) {
  const calls = { list: [], get: [], batchModify: [], trash: [], labelsList: 0, labelsCreate: [] };
  let pageIdx = 0;
  const client = {
    users: {
      messages: {
        async list(params) {
          calls.list.push(params);
          const page = pages[pageIdx++] || { messages: [] };
          return { data: page };
        },
        async get(params) {
          calls.get.push(params);
          const m = messages[params.id];
          if (!m) throw new Error(`no such message ${params.id}`);
          return { data: m };
        },
        async batchModify(params) {
          calls.batchModify.push(params);
          return { data: {} };
        },
        async trash(params) {
          calls.trash.push(params);
          return { data: {} };
        },
      },
      labels: {
        async list() {
          calls.labelsList += 1;
          return { data: { labels } };
        },
        async create(params) {
          calls.labelsCreate.push(params);
          return { data: { id: "Label_99", name: params.requestBody.name } };
        },
      },
    },
  };
  return { client, calls };
}

function rawMessage(id, sizeEstimate, from, subject = "s", date = "d") {
  return {
    id,
    threadId: `${id}-t`,
    sizeEstimate,
    labelIds: ["INBOX", "UNREAD"],
    snippet: "snip",
    payload: {
      headers: [
        { name: "From", value: from },
        { name: "Subject", value: subject },
        { name: "Date", value: date },
      ],
    },
  };
}

describe("extractSender", () => {
  it("keys on the bracketed address, lowercased", () => {
    assert.equal(extractSender("Alice Example <Alice@Example.COM>"), "alice@example.com");
  });
  it("falls back to the trimmed header, then (unknown)", () => {
    assert.equal(extractSender("  Bob@Example.net "), "bob@example.net");
    assert.equal(extractSender(""), "(unknown)");
    assert.equal(extractSender(undefined), "(unknown)");
  });
});

describe("summarizeMessages", () => {
  it("empty set summarizes to zero", () => {
    assert.deepEqual(summarizeMessages([]), {
      count: 0,
      totalSizeBytes: 0,
      bySender: [],
      largest: [],
    });
  });
  it("sums per sender and orders largest first", () => {
    const entries = [
      normalizeMessage(rawMessage("a", 100, "Big <big@x.com>", "big one")),
      normalizeMessage(rawMessage("b", 300, "big@x.com", "big two")),
      normalizeMessage(rawMessage("c", 50, "Small <small@y.com>", "small")),
    ];
    const s = summarizeMessages(entries);
    assert.equal(s.count, 3);
    assert.equal(s.totalSizeBytes, 450);
    assert.deepEqual(s.bySender[0], { sender: "big@x.com", count: 2, sizeBytes: 400 });
    assert.equal(s.largest[0].id, "b");
    assert.equal(s.largest[0].subject, "big two");
  });
});

describe("normalizeMessage", () => {
  it("keeps size estimate, labels, and picked headers", () => {
    const e = normalizeMessage(rawMessage("m1", 2048, "A <a@b.c>", "hi", "Mon"));
    assert.equal(e.sizeEstimate, 2048);
    assert.deepEqual(e.labelIds, ["INBOX", "UNREAD"]);
    assert.equal(e.headers.From, "A <a@b.c>");
    assert.equal(e.headers.Subject, "hi");
    assert.equal(e.headers.Date, "Mon");
  });
});

describe("chunking and trash bodies", () => {
  it("chunks at the 1000 id batch boundary", () => {
    const ids = Array.from({ length: 1001 }, (_, i) => `id-${i}`);
    assert.deepEqual(chunkIds(ids).map((c) => c.length), [1000, 1]);
    const batches = buildTrashBatches(ids);
    assert.equal(batches.length, 2);
    assert.deepEqual(batches[0].addLabelIds, ["TRASH"]);
    assert.deepEqual(batches[0].removeLabelIds, ["INBOX", "SPAM"]);
    assert.equal(batches[1].ids[0], "id-1000");
  });
});

describe("trashMessages with a fake client", () => {
  it("calls batchModify per chunk and reports the count", async () => {
    const { client, calls } = fakeClient();
    const ids = Array.from({ length: 1001 }, (_, i) => `id-${i}`);
    const out = await trashMessages(client, ids);
    assert.deepEqual(out, { trashed: 1001, batches: 2 });
    assert.equal(calls.batchModify.length, 2);
    assert.equal(calls.batchModify[0].requestBody.ids.length, 1000);
    assert.equal(calls.trash.length, 0);
  });
  it("rejects an empty id list before any API call", async () => {
    const { client, calls } = fakeClient();
    await assert.rejects(trashMessages(client, []), /non-empty/);
    assert.equal(calls.batchModify.length, 0);
    assert.equal(calls.trash.length, 0);
  });
});

describe("searchSummary with a fake client", () => {
  it("pages, fetches metadata, and reduces with truncation flag at cap", async () => {
    const { client, calls } = fakeClient({
      pages: [
        { messages: [{ id: "a" }, { id: "b" }], resultSizeEstimate: 3, nextPageToken: "p2" },
        { messages: [{ id: "c" }], resultSizeEstimate: 3 },
      ],
      messages: {
        a: rawMessage("a", 10, "Sender <s@x.com>"),
        b: rawMessage("b", 20, "s@x.com"),
        c: rawMessage("c", 30, "Other <o@y.com>"),
      },
    });
    const s = await searchSummary(client, { q: "is:unread larger:5M", maxMessages: 2 });
    assert.equal(s.count, 2);
    assert.equal(s.totalSizeBytes, 30);
    assert.equal(s.truncated, true);
    assert.deepEqual(s.ids, ["a", "b"]);
    assert.equal(calls.list[0].q, "is:unread larger:5M");
    assert.equal(calls.get.length, 2);
    assert.equal(calls.get[0].format, "metadata");
  });
  it("empty query result summarizes to zero ids", async () => {
    const { client } = fakeClient({ pages: [{ messages: [], resultSizeEstimate: 0 }] });
    const s = await searchSummary(client, { q: "is:unread" });
    assert.equal(s.count, 0);
    assert.deepEqual(s.ids, []);
    assert.equal(s.truncated, false);
  });
});

describe("quota errors: detection, backoff, minute budget", () => {
  const quotaErr = () =>
    Object.assign(new Error("Quota exceeded for quota metric 'Total Query Cost'"), {
      response: { status: 403, data: { error: { message: "Quota exceeded for quota metric 'Total Query Cost' and limit 'Units per minute per user'" } } },
    });
  it("detects 403-quota and 429, ignores other errors", () => {
    assert.equal(isQuotaError(quotaErr()), true);
    assert.equal(isQuotaError(Object.assign(new Error("slow down"), { code: 429 })), true);
    assert.equal(isQuotaError(Object.assign(new Error("not found"), { code: 404 })), false);
    assert.equal(isQuotaError(new Error("boom")), false);
  });
  it("retries quota errors with growing bounded delays, then succeeds", async () => {
    let calls = 0;
    const delays = [];
    const out = await withQuotaRetry(
      async () => {
        calls += 1;
        if (calls < 3) throw quotaErr();
        return "ok";
      },
      { sleep: async (ms) => delays.push(ms), random: () => 0 },
    );
    assert.equal(out, "ok");
    assert.equal(calls, 3);
    assert.deepEqual(delays, [1000, 2000]);
  });
  it("does not retry non-quota errors", async () => {
    let calls = 0;
    await assert.rejects(
      withQuotaRetry(
        async () => {
          calls += 1;
          throw new Error("invalid id");
        },
        { sleep: async () => {} },
      ),
      /invalid id/,
    );
    assert.equal(calls, 1);
  });
  it("minute budget sleeps to the next window instead of overspending", async () => {
    let now = 1_000_000;
    const sleeps = [];
    const budget = createMinuteQuotaBudget({
      limitPerMinute: 50,
      nowFn: () => now,
      sleepFn: async (ms) => {
        sleeps.push(ms);
        now += ms;
      },
    });
    await budget.acquire(QUOTA_COSTS.getMetadata); // 20
    await budget.acquire(QUOTA_COSTS.getMetadata); // 40
    assert.deepEqual(sleeps, []);
    await budget.acquire(QUOTA_COSTS.getMetadata); // would hit 60 > 50: waits for reset
    assert.equal(sleeps.length, 1);
    assert.ok(sleeps[0] >= 60000 - 250);
    assert.equal(budget.snapshot().used, 20);
  });
  it("searchSummary paces metadata fetches through an injected budget", async () => {
    let now = 5_000_000;
    const budget = createMinuteQuotaBudget({
      limitPerMinute: 45, // list(5) + 2 gets(40) fit; the 3rd get waits a window
      nowFn: () => now,
      sleepFn: async (ms) => {
        now += ms;
      },
    });
    const { client, calls } = fakeClient({
      pages: [{ messages: [{ id: "a" }, { id: "b" }, { id: "c" }], resultSizeEstimate: 3 }],
      messages: {
        a: rawMessage("a", 10, "s@x.com"),
        b: rawMessage("b", 10, "s@x.com"),
        c: rawMessage("c", 10, "s@x.com"),
      },
    });
    const s = await searchSummary(client, { q: "is:unread", budget });
    assert.equal(s.count, 3);
    assert.equal(calls.get.length, 3);
    assert.ok(now >= 5_000_000 + 60000); // crossed into a second window
  });
});

describe("label operations", () => {
  it("getOrCreateLabel reuses an existing label case-insensitively", async () => {
    const { client, calls } = fakeClient({ labels: [{ id: "Label_1", name: "Facturas", type: "user" }] });
    const out = await getOrCreateLabel(client, { name: "facturas" });
    assert.deepEqual(out, { id: "Label_1", name: "Facturas", created: false });
    assert.equal(calls.labelsCreate.length, 0);
  });
  it("getOrCreateLabel creates when missing", async () => {
    const { client, calls } = fakeClient();
    const out = await getOrCreateLabel(client, { name: "Facturas" });
    assert.equal(out.id, "Label_99");
    assert.equal(out.created, true);
    assert.equal(calls.labelsCreate[0].requestBody.name, "Facturas");
  });
  it("createLabel rejects an empty name", async () => {
    const { client } = fakeClient();
    await assert.rejects(createLabel(client, { name: "  " }), /non-empty/);
  });
  it("buildLabelBatches honors removeFromInbox and chunking", () => {
    const ids = Array.from({ length: 1001 }, (_, i) => `id-${i}`);
    const a = buildLabelBatches(ids, "Label_1");
    assert.equal(a.length, 2);
    assert.deepEqual(a[0].addLabelIds, ["Label_1"]);
    assert.deepEqual(a[0].removeLabelIds, ["INBOX"]);
    const b = buildLabelBatches(["x"], "Label_1", { removeFromInbox: false });
    assert.deepEqual(b[0].removeLabelIds, []);
  });
  it("labelMessages applies via batchModify and rejects empty inputs", async () => {
    const { client, calls } = fakeClient();
    const out = await labelMessages(client, { ids: ["a", "b", "a"], labelId: "Label_1" });
    assert.deepEqual(out, { labeled: 2, batches: 1, labelId: "Label_1", removedFromInbox: true });
    assert.deepEqual(calls.batchModify[0].requestBody.ids, ["a", "b"]);
    await assert.rejects(labelMessages(client, { ids: [], labelId: "Label_1" }), /non-empty/);
    await assert.rejects(labelMessages(client, { ids: ["a"] }), /labelId/);
  });
});

describe("oauth client path precedence", () => {
  it("env wins, then dedicated gmail client when present, else legacy file", () => {
    assert.equal(oauthClientPath({ GOOGLE_OAUTH_CLIENT_JSON: "/x/c.json" }, () => true), "/x/c.json");
    assert.match(oauthClientPath({}, () => true), /gmail-oauth-client\.json$/);
    assert.match(oauthClientPath({}, () => false), /google-oauth-client\.json$/);
  });
});

describe("credential file resolution (no values in errors)", () => {
  it("parses the installed OAuth client shape", () => {
    const parsed = parseOAuthClient(
      JSON.stringify({ installed: { client_id: "cid", client_secret: DUMMY_SECRET } }),
      "/tmp/client.json",
    );
    assert.equal(parsed.clientId, "cid");
    assert.equal(parsed.clientSecret, DUMMY_SECRET);
  });
  it("rejects a client file without id/secret, naming the path only", () => {
    assert.throws(() => parseOAuthClient({ installed: {} }, "/tmp/client.json"), (e) => {
      assert.match(e.message, /\/tmp\/client\.json/);
      assert.ok(!e.message.includes(DUMMY_SECRET));
      return true;
    });
  });
  it("resolves token paths: env > account > default > single file", () => {
    rmSync(TOKENS, { recursive: true, force: true });
    mkdirSync(TOKENS, { recursive: true });
    writeFileSync(join(TOKENS, "only.json"), JSON.stringify({ refresh_token: DUMMY_TOKEN }));
    assert.equal(
      resolveGmailTokenPath({ env: { GMAIL_TOKEN_JSON: "/tmp/env-token.json" }, tokensDir: TOKENS }),
      "/tmp/env-token.json",
    );
    assert.equal(
      resolveGmailTokenPath({ account: "A@Example.com", env: {}, tokensDir: TOKENS }),
      join(TOKENS, "a@example.com.json"),
    );
    assert.equal(resolveGmailTokenPath({ env: {}, tokensDir: TOKENS }), join(TOKENS, "only.json"));
    writeFileSync(join(TOKENS, "default.json"), JSON.stringify({ refresh_token: DUMMY_TOKEN }));
    assert.equal(resolveGmailTokenPath({ env: {}, tokensDir: TOKENS }), join(TOKENS, "default.json"));
  });
  it("missing token error names the setup command and leaks nothing", () => {
    rmSync(TOKENS, { recursive: true, force: true });
    mkdirSync(TOKENS, { recursive: true });
    assert.throws(
      () => loadGmailToken({ account: "a@example.com", env: {}, tokensDir: TOKENS }),
      (e) => {
        assert.match(e.message, /gmail-auth\.mjs/);
        assert.match(e.message, /--expect a@example\.com/);
        assert.ok(!e.message.includes(DUMMY_TOKEN));
        assert.ok(!e.message.includes(DUMMY_SECRET));
        return true;
      },
    );
    rmSync(TOKENS, { recursive: true, force: true });
  });
});
