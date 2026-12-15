/** notion-batch tests — run with: node --test test/ (mocked fetch, no network, no token) */
import { describe, it, beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";
import { writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { parseId, richText, renderBlock, fetchTree, resolveNotionKey, loadNotionCredentials } from "../server.js";

const FAKE = "ntn_dummy_env";
const credFile = join(tmpdir(), "notion-creds-test.toml");

describe("resolveNotionKey — multi-workspace (credentials.toml)", () => {
  beforeEach(() => {
    delete process.env.NOTION_API_KEY;
    process.env.NOTION_CREDENTIALS_FILE = credFile;
    writeFileSync(credFile, 'default = "beta"\n\nalpha = "ntn_dummy_alpha"\nbeta = "ntn_dummy_beta"\n');
  });
  afterEach(() => {
    delete process.env.NOTION_CREDENTIALS_FILE;
    delete process.env.NOTION_API_KEY;
    rmSync(credFile, { force: true });
  });
  it("loads flat credentials and picks the default workspace", () => {
    assert.deepEqual(loadNotionCredentials(), { default: "beta", alpha: "ntn_dummy_alpha", beta: "ntn_dummy_beta" });
    assert.equal(resolveNotionKey(), "ntn_dummy_beta");
  });
  it("explicit workspace wins over env and default", () => {
    process.env.NOTION_API_KEY = FAKE;
    assert.equal(resolveNotionKey("alpha"), "ntn_dummy_alpha");
  });
  it("env wins over toml default when no workspace is given", () => {
    process.env.NOTION_API_KEY = FAKE;
    assert.equal(resolveNotionKey(), FAKE);
  });
  it("unknown workspace throws naming available workspaces (no secrets)", () => {
    assert.throws(() => resolveNotionKey("gamma"), (e) => {
      assert.match(e.message, /Unknown Notion workspace "gamma" \(available: alpha, beta\)/);
      assert.ok(!e.message.includes("ntn_dummy_alpha"));
      assert.ok(!e.message.includes(FAKE));
      return true;
    });
  });
  it("missing env and missing file throws naming the env var and file", () => {
    process.env.NOTION_CREDENTIALS_FILE = join(tmpdir(), "notion-creds-absent.toml");
    assert.throws(() => resolveNotionKey(), /NOTION_API_KEY is not set/);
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
    assert.ok(seenAuth.every((a) => a === "Bearer ntn_dummy_alpha"));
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
