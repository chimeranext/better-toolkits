/**
 * CDP helpers — attach only. This module never launches Chrome.
 */
import { chromium } from "playwright-core";
import { assertHeadedEnv, assertHeadedUserAgent } from "./headed.js";
import { buildHar, defaultHarPath, recordNetwork, writeHar } from "./har.js";

export const DEFAULT_CDP_URL = "http://127.0.0.1:9222";

/**
 * @param {NodeJS.ProcessEnv} [env]
 */
export function resolveCdpUrl(env = process.env) {
  const raw = (env.BROWSER_CDP_URL || env.DEVTOOLS_E2E_CDP_URL || "").trim();
  return raw || DEFAULT_CDP_URL;
}

/**
 * @param {string} cdpUrl
 */
export async function fetchJsonVersion(cdpUrl) {
  const base = cdpUrl.replace(/\/$/, "");
  const res = await fetch(`${base}/json/version`);
  if (!res.ok) {
    throw new Error(
      `CDP ${base}/json/version returned HTTP ${res.status}. Start headed Chrome with scripts/chrome-cdp-up.sh first.`,
    );
  }
  return res.json();
}

/**
 * Connect over CDP, enforce headed, run fn, disconnect (browser stays up).
 * @template T
 * @param {(ctx: { browser: import('playwright-core').Browser, context: import('playwright-core').BrowserContext, page: import('playwright-core').Page, cdpUrl: string, version: object }) => Promise<T>} fn
 * @param {{ env?: NodeJS.ProcessEnv, cdpUrl?: string }} [opts]
 */
export async function withCdpPage(fn, opts = {}) {
  const env = opts.env || process.env;
  assertHeadedEnv(env);
  const cdpUrl = opts.cdpUrl || resolveCdpUrl(env);
  const version = await fetchJsonVersion(cdpUrl);
  const ua = version["User-Agent"] || version.UserAgent || "";
  assertHeadedUserAgent(ua);

  const browser = await chromium.connectOverCDP(cdpUrl);
  const harPath = opts.harPath || defaultHarPath(env);
  let recorder = null;
  try {
    const context = browser.contexts()[0] || (await browser.newContext());
    const page = context.pages()[0] || (await context.newPage());
    // Network is always enabled and a HAR is always written for every attach.
    const cdp = await context.newCDPSession(page);
    recorder = await recordNetwork(cdp);
    return await fn({ browser, context, page, cdpUrl, version, harPath });
  } finally {
    const entries = recorder ? await recorder.stop() : [];
    writeHar(buildHar(entries), harPath);
    console.error(`[devtools-e2e] HAR saved: ${harPath} (${entries.length} entries)`);
    // Disconnect client only — do not close the headed Chrome process.
    await browser.close().catch(() => {});
  }
}
