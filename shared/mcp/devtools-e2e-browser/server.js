#!/usr/bin/env node
/**
 * devtools-e2e-browser — local, stateless ViteMCP server (stdio) for headed
 * Chrome E2E over a shared CDP endpoint.
 *
 * Why: Cursor/OpenCode Playwright MCP and chrome-devtools-mcp each launch their
 * own Chrome by default. Agents that call both get two automation windows and
 * flaky local dogfood. This server attaches to ONE headed Chrome via
 * BROWSER_CDP_URL (default http://127.0.0.1:9222) and never starts headless.
 *
 * Stateless: every tools/call reconnects over CDP, acts, then disconnects the
 * Playwright client. The Chrome process is owned by scripts/chrome-cdp-up.sh
 * (MfS), not by this MCP process. No secrets are stored in memory.
 *
 * Headed-only: HEADLESS / --headless / HeadlessChrome User-Agent → UserError.
 *
 * Tools:
 *   - browser_status
 *   - browser_tabs
 *   - browser_navigate
 *   - browser_snapshot
 *   - browser_screenshot
 *   - browser_evaluate
 */
import { ViteMCP, UserError } from "@vitemcp/server";
import { z } from "zod";
import { assertHeadedEnv } from "./headed.js";
import { fetchJsonVersion, resolveCdpUrl, withCdpPage } from "./cdp.js";

function asUserError(err) {
  if (err instanceof UserError) throw err;
  const msg = err?.message || String(err);
  throw new UserError(msg);
}

const server = new ViteMCP({
  name: "devtools-e2e-browser",
  version: "0.1.0",
});

server.addTool({
  name: "browser_status",
  description:
    "Check the shared headed CDP endpoint (BROWSER_CDP_URL). Fails if headless env is set or if Chrome is not reachable / reports HeadlessChrome.",
  parameters: z.object({}),
  execute: async () => {
    try {
      assertHeadedEnv();
      const cdpUrl = resolveCdpUrl();
      const version = await fetchJsonVersion(cdpUrl);
      const ua = version["User-Agent"] || "";
      if (/HeadlessChrome/i.test(ua)) {
        throw new UserError(
          "Attached Chrome is headless (HeadlessChrome User-Agent). Use scripts/chrome-cdp-up.sh for a visible window.",
        );
      }
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(
              {
                ok: true,
                headed: true,
                cdpUrl,
                browser: version.Browser || null,
                webSocketDebuggerUrl: version.webSocketDebuggerUrl || null,
              },
              null,
              2,
            ),
          },
        ],
      };
    } catch (err) {
      asUserError(err);
    }
  },
});

server.addTool({
  name: "browser_tabs",
  description: "List open pages/tabs on the shared headed Chrome (CDP attach).",
  parameters: z.object({}),
  execute: async () => {
    try {
      const result = await withCdpPage(async ({ context, cdpUrl, version }) => {
        const pages = context.pages();
        return {
          cdpUrl,
          browser: version.Browser || null,
          tabs: await Promise.all(
            pages.map(async (p, i) => ({
              index: i,
              url: p.url(),
              title: await p.title().catch(() => ""),
            })),
          ),
        };
      });
      return {
        content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
      };
    } catch (err) {
      asUserError(err);
    }
  },
});

server.addTool({
  name: "browser_navigate",
  description:
    "Navigate the active tab of the shared headed Chrome to a URL (Playwright over CDP). Chrome must already be up via scripts/chrome-cdp-up.sh.",
  parameters: z.object({
    url: z.string().url().describe("Absolute URL to open"),
  }),
  execute: async ({ url }) => {
    try {
      const result = await withCdpPage(async ({ page }) => {
        await page.goto(url, { waitUntil: "domcontentloaded" });
        return { url: page.url(), title: await page.title() };
      });
      return {
        content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
      };
    } catch (err) {
      asUserError(err);
    }
  },
});

server.addTool({
  name: "browser_snapshot",
  description:
    "Return a text accessibility-style snapshot of the active page (role/name tree via aria snapshot when available, else body innerText).",
  parameters: z.object({}),
  execute: async () => {
    try {
      const result = await withCdpPage(async ({ page }) => {
        let snapshot = "";
        if (typeof page.locator("body").ariaSnapshot === "function") {
          snapshot = await page.locator("body").ariaSnapshot();
        } else {
          snapshot = await page.locator("body").innerText();
        }
        return { url: page.url(), title: await page.title(), snapshot };
      });
      return {
        content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
      };
    } catch (err) {
      asUserError(err);
    }
  },
});

server.addTool({
  name: "browser_screenshot",
  description:
    "Capture a PNG screenshot of the active page as base64 (visible headed Chrome).",
  parameters: z.object({
    fullPage: z
      .boolean()
      .optional()
      .describe("If true, capture the full scrollable page (default false)"),
  }),
  execute: async ({ fullPage }) => {
    try {
      const result = await withCdpPage(async ({ page }) => {
        const buf = await page.screenshot({
          type: "png",
          fullPage: Boolean(fullPage),
        });
        return {
          url: page.url(),
          mimeType: "image/png",
          base64: buf.toString("base64"),
        };
      });
      return {
        content: [
          {
            type: "image",
            data: result.base64,
            mimeType: result.mimeType,
          },
          {
            type: "text",
            text: JSON.stringify({ url: result.url, mimeType: result.mimeType }, null, 2),
          },
        ],
      };
    } catch (err) {
      asUserError(err);
    }
  },
});

server.addTool({
  name: "browser_evaluate",
  description:
    "Run a JavaScript function body in the page context and return the JSON-serializable result.",
  parameters: z.object({
    expression: z
      .string()
      .describe("JavaScript expression evaluated in the page (e.g. document.title)"),
  }),
  execute: async ({ expression }) => {
    try {
      // Agent E2E surface (same class as CDP Runtime.evaluate): expression runs
      // inside the page, not in the MCP Node process.
      const result = await withCdpPage(async ({ page }) => {
        const value = await page.evaluate(async (expr) => {
          const fn = new Function(`"use strict"; return (${expr});`);
          return await fn();
        }, expression);
        return { url: page.url(), value };
      });
      return {
        content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
      };
    } catch (err) {
      asUserError(err);
    }
  },
});

if (process.argv[1]?.endsWith("server.js")) {
  await server.start({ transportType: "stdio" });
}
