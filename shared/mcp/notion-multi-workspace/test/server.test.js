/** notion-multi-workspace tests — run with: node --test test/ (mocked fetch, no network, no token) */
import { describe, it, beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";
import { writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { parseId, richText, renderBlock, fetchTree, resolveNotionKey, loadNotionCredentials, contentAccessHint, firstDataSourceId, queryDb } from "../server.js";

const FAKE = "ntn_dummy_env";
const credFile = join(tmpdir(), "notion-creds-test.toml");

describe("resolveNotionKey — multi-workspace (SCS slot model)", () => {
  const secretsFile = join(tmpdir(), "notion-secrets-test.env");
  beforeEach(() => {
    delete process.env.NOTION_API_KEY;
    process.env.NOTION_CREDENTIALS_FILE = credFile;
    process.env.AGENTS_SECRETS_ENV_FILE = secretsFile;
    // TOML: non-secret pointer/index (slot -> alias).
    writeFileSync(
      credFile,
      [
        'secrets_env = "' + secretsFile.replace(String.fromCharCode(92), "/") + '"',
        'default = "beta"',
        'NOTION_WORKSPACE01 = "alpha"',
        'NOTION_WORKSPACE02 = "beta"',
      ].join("\n") + "\n",
    );
    // secrets.env: secrets only.
    writeFileSync(
      secretsFile,
      [
        "%HOSTNAME%_MCP_NOTION_%NOTION_WORKSPACE01%_API_KEY=secret-alpha",
        "%HOSTNAME%_MCP_NOTION_%NOTION_WORKSPACE02%_API_KEY=secret-beta",
      ].join("\n") + "\n",
    );
  });
  afterEach(() => {
    delete process.env.NOTION_CREDENTIALS_FILE;
    delete process.env.AGENTS_SECRETS_ENV_FILE;
    delete process.env.NOTION_API_KEY;
    rmSync(credFile, { force: true });
    rmSync(secretsFile, { force: true });
  });
  it("loads flat non-secret config and resolves default workspace via slot/macro", () => {
    const creds = loadNotionCredentials();
    assert.equal(creds.default, "beta");
    assert.equal(creds.NOTION_WORKSPACE01, "alpha");
    assert.equal(resolveNotionKey(), "secret-beta");
  });
  it("explicit workspace wins over env and default", () => {
    process.env.NOTION_API_KEY = FAKE;
    assert.equal(resolveNotionKey("alpha"), "secret-alpha");
  });
  it("legacy env wins when no workspace is given", () => {
    process.env.NOTION_API_KEY = FAKE;
    assert.equal(resolveNotionKey(), FAKE);
  });
  it("unknown workspace throws naming available workspaces (no secrets)", () => {
    assert.throws(() => resolveNotionKey("gamma"), (e) => {
      assert.match(e.message, /no NOTION_WORKSPACE\* slot maps to "gamma"/);
      assert.match(e.message, /available: alpha, beta/);
      assert.ok(!e.message.includes("secret-alpha"));
      assert.ok(!e.message.includes(FAKE));
      return true;
    });
  });
  it("does not read secrets from TOML (SCS: TOML is non-secret pointer only)", () => {
    writeFileSync(credFile, [
      'secrets_env = "' + secretsFile.replace(String.fromCharCode(92), "/") + '"',
      'default = "alpha"',
      'NOTION_WORKSPACE01 = "alpha"',
    ].join("\n") + "\n");
    assert.equal(resolveNotionKey("alpha"), "secret-alpha");
  });
  it("fails when slotted secret key is missing", () => {
    writeFileSync(secretsFile, "");
    assert.throws(() => resolveNotionKey("alpha"), /secret key .*NOTION_WORKSPACE01.* is not set/);
  });
  it("missing env and no default slot mapping throws clear error", () => {
    process.env.NOTION_CREDENTIALS_FILE = join(tmpdir(), "notion-creds-absent.toml");
    process.env.AGENTS_SECRETS_ENV_FILE = join(tmpdir(), "notion-secrets-absent.env");
    assert.throws(() => resolveNotionKey(), /no workspace alias/);
  });
  it("fetchTree sends the workspace token on every call", async () => {
    const ROOT = "c".repeat(32);
    const seenAuth = [];
    const captureFetch = async (url, init) => {
      seenAuth.push(init.headers.Authorization);
      const path = new URL(url).pathname;
      if (path === `/v1/pages/${ROOT}`) {
        return { ok: true, json: async () => ({ object: "page", id: ROOT, properties: { title: { type: "title", title: [{ plain_text: "Hub" }] } } }) };
      }
      if (path === `/v1/blocks/${ROOT}/children`) {
        return { ok: true, json: async () => ({ results: [] }) };
      }
      throw new Error(`unexpected request: ${url}`);
    };
    await fetchTree(ROOT, { maxDepth: 0, maxPages: 2, fetchFn: captureFetch, throttleMs: 0, workspace: "alpha" });
    assert.ok(seenAuth.length >= 2);
    assert.ok(seenAuth.every((a) => a === "Bearer secret-alpha"));
  });
});

describe("contentAccessHint — grant missing is an owner action with a direct URL", () => {
  it("names the exact connection URL from an object_not_found payload", () => {
    const hint = contentAccessHint(
      JSON.stringify({ code: "object_not_found", additional_data: { integration_id: "43750e16-ac2f-81e1-9784-0027025075cf" } }),
    );
    assert.match(hint, /Content access is not granted/);
    assert.match(hint, /developers\/connections\/43750e16-ac2f-81e1-9784-0027025075cf/);
    assert.match(hint, /No API or CLI endpoint can grant it/);
  });
  it("falls back to the connections list without an integration id", () => {
    const hint = contentAccessHint("404 object_not_found");
    assert.match(hint, /developers\/connections → Content access/);
  });
  it("fetchTree on an inaccessible root fails with the grant hint (no silent generic error)", async () => {
    process.env.NOTION_API_KEY = "test-dummy";
    const ROOT = "d".repeat(32);
    const denied = async () => ({
      ok: false,
      status: 404,
      text: async () =>
        JSON.stringify({
          object: "error",
          status: 404,
          code: "object_not_found",
          message: "Could not find database. Make sure the database is shared with your integration.",
          additional_data: { integration_id: "43750e16-ac2f-81e1-9784-0027025075cf" },
        }),
    });
    await assert.rejects(
      fetchTree(ROOT, { maxDepth: 0, maxPages: 2, fetchFn: denied, throttleMs: 0 }),
      (e) => {
        assert.match(e.message, /neither an accessible page nor database/);
        assert.match(e.message, /Content access is not granted/);
        assert.match(e.message, /developers\/connections\/43750e16-ac2f-81e1-9784-0027025075cf/);
        return true;
      },
    );
    delete process.env.NOTION_API_KEY;
  });
});

describe("parseId", () => {
  it("extracts 32-hex from notion URLs", () => {
    assert.equal(parseId("https://app.notion.com/p/a7ad121dfabb477092d25eed4ecd38d0"), "a7ad121dfabb477092d25eed4ecd38d0");
  });
  it("strips dashes from UUIDs", () => {
    assert.equal(parseId("81dc2be4-1e3c-4fe7-8d06-07375a0ee9a9"), "81dc2be41e3c4fe78d0607375a0ee9a9");
  });
  it("throws on garbage", () => {
    assert.throws(() => parseId("not-an-id"), /cannot parse/);
  });
});

describe("richText", () => {
  it("keeps links verbatim with annotations", () => {
    const out = richText([
      { plain_text: "doc", href: "https://example.com/x", annotations: { bold: true } },
    ]);
    assert.equal(out, "[**doc**](https://example.com/x)");
  });
});

describe("renderBlock", () => {
  it("resolves bookmark destinations verbatim (the native-MCP blind spot)", () => {
    const { md } = renderBlock({
      id: "b1", type: "bookmark",
      bookmark: { url: "https://www.youtube.com/playlist?list=PLXkcIZjeJAbDOFwUtdZBe1rzqm5LPvHyF", caption: [] },
    });
    assert.equal(md, "[https://www.youtube.com/playlist?list=PLXkcIZjeJAbDOFwUtdZBe1rzqm5LPvHyF](https://www.youtube.com/playlist?list=PLXkcIZjeJAbDOFwUtdZBe1rzqm5LPvHyF)");
  });
  it("keeps external video URLs", () => {
    const { md } = renderBlock({
      id: "b2", type: "video", video: { type: "external", external: { url: "https://www.youtube.com/watch?v=Sq1S4sZJXMc" } },
    });
    assert.equal(md, "[video](https://www.youtube.com/watch?v=Sq1S4sZJXMc)");
  });
  it("queues child pages for recursion", () => {
    const { descend } = renderBlock({ id: "b3", type: "child_page", child_page: { title: "Sub" } });
    assert.deepEqual(descend, [{ id: "b3", kind: "page" }]);
  });
  it("renders table rows as pipes", () => {
    const { md } = renderBlock({
      id: "b4", type: "table_row",
      table_row: { cells: [[{ plain_text: "a" }], [{ plain_text: "b", href: "https://e.com" }]] },
    });
    assert.equal(md, "| a | [b](https://e.com) |");
  });
});

describe("fetchTree (mocked API)", () => {
  const ROOT = "a".repeat(32);
  const CHILD = "b".repeat(32);
  const routes = {
    [`/v1/pages/${ROOT}`]: { object: "page", id: ROOT, properties: { title: { type: "title", title: [{ plain_text: "Hub" }] } } },
    [`/v1/blocks/${ROOT}/children`]: {
      results: [
        { id: "bm1", type: "bookmark", bookmark: { url: "https://example.com/guide", caption: [] } },
        { id: CHILD, type: "child_page", child_page: { title: "Sub" } },
      ],
    },
    [`/v1/pages/${CHILD}`]: { object: "page", id: CHILD, properties: { title: { type: "title", title: [{ plain_text: "Sub" }] } } },
    [`/v1/blocks/${CHILD}/children`]: {
      results: [{ id: "p1", type: "paragraph", paragraph: { rich_text: [{ plain_text: "hello" }] } }],
    },
  };
  const mockFetch = async (url) => {
    const path = new URL(url).pathname + new URL(url).search;
    const key = Object.keys(routes).find((k) => path.startsWith(k));
    assert.ok(key, `unexpected request: ${url}`);
    return { ok: true, json: async () => routes[key] };
  };

  it("recurses hub → child with verbatim bookmark URL", async () => {
    process.env.NOTION_API_KEY = "test-dummy";
    const tree = await fetchTree(ROOT, { maxDepth: 4, maxPages: 10, fetchFn: mockFetch, throttleMs: 0 });
    assert.equal(tree.pages.length, 2);
    assert.ok(tree.pages[0].markdown.includes("[https://example.com/guide](https://example.com/guide)"));
    assert.ok(tree.pages[1].markdown.includes("hello"));
    delete process.env.NOTION_API_KEY;
  });
});

describe("fetchTree — block children (additional use case, 2026-12-22)", () => {
  const HUB = "a".repeat(32);
  const TOGGLE = "b".repeat(32);
  const NESTED = "c".repeat(32);
  const TEXT = "hola desde el bloque anidado";

  function jsonResponse(obj) {
    return { ok: true, status: 200, json: async () => obj };
  }

  function blockBody(id) {
    return { ok: false, status: 400, json: async () => ({ object: "error", code: "validation_error", message: `Provided ID ${id} is a block, not a page` }) };
  }

  it("splices a nested toggle instead of requesting /pages/<block-id>", async () => {
    process.env.NOTION_API_KEY = "test-dummy";
    const requested = [];
    const mockFetch = async (url) => {
      requested.push(url);
      if (url.includes(`/pages/${HUB}`)) {
        return jsonResponse({ object: "page", id: HUB, properties: { title: { type: "title", title: [{ plain_text: "Hub" }] } } });
      }
      if (url.includes(`/blocks/${HUB}/children`)) {
        return jsonResponse({ results: [{ id: TOGGLE, type: "toggle", has_children: true, toggle: {} }], has_more: false });
      }
      if (url.includes(`/blocks/${TOGGLE}/children`)) {
        return jsonResponse({ results: [{ id: NESTED, type: "toggle", has_children: true, toggle: {} }], has_more: false });
      }
      if (url.includes(`/pages/${NESTED}`) || url.includes(`/databases/${NESTED}`)) return blockBody(NESTED);
      if (url.includes(`/blocks/${NESTED}/children`)) {
        return jsonResponse({ results: [{ id: "d".repeat(32), type: "paragraph", has_children: false, paragraph: { rich_text: [{ plain_text: TEXT }] } }], has_more: false });
      }
      throw new Error(`unexpected request: ${url}`);
    };
    const tree = await fetchTree(HUB, { maxDepth: 4, maxPages: 10, fetchFn: mockFetch, throttleMs: 0 });
    const all = tree.pages.map((p) => p.markdown).join("\n");
    assert.ok(all.includes(TEXT), all);
    assert.ok(tree.pages.some((p) => p.id === NESTED));
    delete process.env.NOTION_API_KEY;
  });

  it("splices a queued id that resolves to a block, not a page", async () => {
    process.env.NOTION_API_KEY = "test-dummy";
    const BLOCK = "e".repeat(32);
    const mockFetch = async (url) => {
      if (url.includes(`/pages/${HUB}`)) {
        return jsonResponse({ object: "page", id: HUB, properties: { title: { type: "title", title: [{ plain_text: "Hub" }] } } });
      }
      if (url.includes(`/blocks/${HUB}/children`)) {
        return jsonResponse({ results: [{ id: BLOCK, type: "child_page", has_children: true, child_page: { title: "blocky" } }], has_more: false });
      }
      if (url.includes(`/pages/${BLOCK}`) || url.includes(`/databases/${BLOCK}`)) return blockBody(BLOCK);
      if (url.includes(`/blocks/${BLOCK}/children`)) {
        return jsonResponse({ results: [{ id: "f".repeat(32), type: "paragraph", has_children: false, paragraph: { rich_text: [{ plain_text: TEXT }] } }], has_more: false });
      }
      throw new Error(`unexpected request: ${url}`);
    };
    const tree = await fetchTree(HUB, { maxDepth: 4, maxPages: 10, fetchFn: mockFetch, throttleMs: 0 });
    const all = tree.pages.map((p) => p.markdown).join("\n");
    assert.ok(all.includes(TEXT), all);
    delete process.env.NOTION_API_KEY;
  });
});

describe("queryDb — data source resolution (API 2025-09-03)", () => {
  const DB = "e".repeat(32);
  const DS1 = "f".repeat(32);
  const DS2 = "1".repeat(32);
  const ROW1 = "2".repeat(32);
  const ROW2 = "3".repeat(32);
  const INTEGRATION = "43750e16-ac2f-81e1-9784-0027025075cf";
  const row = (id, title) => ({
    object: "page", id,
    properties: { Name: { type: "title", title: [{ plain_text: title }] } },
  });
  const dbObj = (data_sources) => ({
    object: "database", id: DB,
    title: [{ plain_text: "Tasks" }],
    data_sources,
  });
  const notFound = () => ({
    ok: false, status: 404,
    text: async () => JSON.stringify({
      object: "error", status: 404, code: "object_not_found",
      message: "Could not find database. Make sure the database is shared with your integration.",
      additional_data: { integration_id: INTEGRATION },
    }),
  });

  // handlers: map "METHOD /path" -> response object | () => response | {status:404}
  function makeFetch(handlers) {
    const calls = [];
    const fetchFn = async (url, init = {}) => {
      const path = new URL(url).pathname;
      const body = init.body ? JSON.parse(init.body) : undefined;
      calls.push({ path, method: init.method ?? "GET", version: init.headers?.["Notion-Version"], body });
      const handler = handlers[`${calls[calls.length - 1].method} ${path}`];
      assert.ok(handler, `unexpected request: ${init.method ?? "GET"} ${path}`);
      const res = typeof handler === "function" ? handler(body) : handler;
      if (res?.status === 404) return notFound();
      return { ok: true, json: async () => res };
    };
    return { fetchFn, calls };
  }

  beforeEach(() => { process.env.NOTION_API_KEY = "test-dummy"; });
  afterEach(() => { delete process.env.NOTION_API_KEY; });

  it("firstDataSourceId returns the first entry id and throws on empty/missing", () => {
    assert.equal(firstDataSourceId(dbObj([{ id: DS1, name: "A" }, { id: DS2, name: "B" }])), DS1);
    assert.throws(() => firstDataSourceId(dbObj([])), /has no data sources to query/);
    assert.throws(() => firstDataSourceId({ object: "database", id: DB }), /has no data sources to query/);
  });

  it("resolves via retrieve database, then queries the data source — never the legacy path", async () => {
    const { fetchFn, calls } = makeFetch({
      [`GET /v1/databases/${DB}`]: dbObj([{ id: DS1, name: "Tasks" }]),
      [`POST /v1/data_sources/${DS1}/query`]: { results: [row(ROW1, "One")], has_more: false, next_cursor: null },
    });
    const rows = await queryDb(DB, fetchFn, 0, undefined);
    assert.deepEqual(rows.map((r) => r.id), [ROW1]);
    assert.deepEqual(calls.map((c) => `${c.method} ${c.path}`), [
      `GET /v1/databases/${DB}`,
      `POST /v1/data_sources/${DS1}/query`,
    ]);
    assert.ok(calls.every((c) => c.version === "2025-09-03"));
    assert.ok(!calls.some((c) => c.path === `/v1/databases/${DB}/query`));
    assert.equal(calls[1].body.page_size, 100);
  });

  it("multi-source database queries only the first data source", async () => {
    const { fetchFn, calls } = makeFetch({
      [`GET /v1/databases/${DB}`]: dbObj([{ id: DS1, name: "A" }, { id: DS2, name: "B" }]),
      [`POST /v1/data_sources/${DS1}/query`]: { results: [row(ROW1, "One")], has_more: false, next_cursor: null },
    });
    const rows = await queryDb(DB, fetchFn, 0, undefined);
    assert.deepEqual(rows.map((r) => r.id), [ROW1]);
    assert.ok(!calls.some((c) => c.path === `/v1/data_sources/${DS2}/query`));
  });

  it("paginates the data source query with start_cursor on the same data source", async () => {
    const { fetchFn, calls } = makeFetch({
      [`GET /v1/databases/${DB}`]: dbObj([{ id: DS1, name: "Tasks" }]),
      [`POST /v1/data_sources/${DS1}/query`]: (body) =>
        body.start_cursor === "cursor2"
          ? { results: [row(ROW2, "Two")], has_more: false, next_cursor: null }
          : { results: [row(ROW1, "One")], has_more: true, next_cursor: "cursor2" },
    });
    const rows = await queryDb(DB, fetchFn, 0, undefined);
    assert.deepEqual(rows.map((r) => r.id), [ROW1, ROW2]);
    const posts = calls.filter((c) => c.method === "POST");
    assert.equal(posts.length, 2);
    assert.equal(posts[1].body.start_cursor, "cursor2");
    assert.ok(posts.every((c) => c.path === `/v1/data_sources/${DS1}/query`));
  });

  it("empty data_sources fails naming the database and issues no query", async () => {
    const { fetchFn, calls } = makeFetch({
      [`GET /v1/databases/${DB}`]: dbObj([]),
    });
    await assert.rejects(queryDb(DB, fetchFn, 0, undefined), (e) => {
      assert.match(e.message, /has no data sources to query/);
      assert.ok(e.message.includes(DB));
      return true;
    });
    assert.deepEqual(calls.map((c) => c.method), ["GET"]);
  });

  it("404 on resolve keeps the content-access hint with the exact connection URL", async () => {
    const { fetchFn } = makeFetch({
      [`GET /v1/databases/${DB}`]: { status: 404 },
    });
    await assert.rejects(queryDb(DB, fetchFn, 0, undefined), (e) => {
      assert.match(e.message, /Content access is not granted/);
      assert.ok(e.message.includes(`/developers/connections/${INTEGRATION}`));
      return true;
    });
  });

  it("404 on the data source query keeps the content-access hint", async () => {
    const { fetchFn } = makeFetch({
      [`GET /v1/databases/${DB}`]: dbObj([{ id: DS1, name: "Tasks" }]),
      [`POST /v1/data_sources/${DS1}/query`]: { status: 404 },
    });
    await assert.rejects(queryDb(DB, fetchFn, 0, undefined), /Content access is not granted/);
  });

  it("fetchTree on a database root lists rows from the data source query", async () => {
    const { fetchFn, calls } = makeFetch({
      [`GET /v1/pages/${DB}`]: { status: 404 },
      [`GET /v1/databases/${DB}`]: dbObj([{ id: DS1, name: "Tasks" }]),
      [`POST /v1/data_sources/${DS1}/query`]: { results: [row(ROW1, "One"), row(ROW2, "Two")], has_more: false, next_cursor: null },
    });
    const tree = await fetchTree(DB, { maxDepth: 0, maxPages: 10, fetchFn, throttleMs: 0 });
    assert.equal(tree.pages.length, 1);
    assert.equal(tree.pages[0].title, "Tasks");
    assert.ok(tree.pages[0].markdown.includes("- [One]("));
    assert.ok(tree.pages[0].markdown.includes("- [Two]("));
    assert.ok(calls.some((c) => c.path === `/v1/data_sources/${DS1}/query`));
    assert.ok(!calls.some((c) => c.path === `/v1/databases/${DB}/query`));
    assert.ok(calls.every((c) => c.version === "2025-09-03"));
  });
});
