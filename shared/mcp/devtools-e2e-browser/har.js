/**
 * HAR recorder over CDP.
 * Network is always enabled and a HAR is always written for every browser
 * attach. Headless is rejected elsewhere (headed.js).
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join } from "node:path";

/**
 * Default HAR directory. Harness-neutral: XDG state home, not any harness
 * directory. Override with DEVTOOLS_E2E_HAR_DIR.
 * @param {NodeJS.ProcessEnv} [env]
 */
export function defaultHarDir(env = process.env) {
  const explicit = (env.DEVTOOLS_E2E_HAR_DIR || "").trim();
  if (explicit) return explicit;
  const state = (env.XDG_STATE_HOME || "").trim() || join(homedir(), ".local", "state");
  return join(state, "devtools-e2e", "har");
}

/**
 * Default HAR path for one attach.
 * @param {NodeJS.ProcessEnv} [env]
 * @param {Date} [now]
 */
export function defaultHarPath(env = process.env, now = new Date()) {
  const stamp = now.toISOString().replace(/[:.]/g, "-");
  return join(defaultHarDir(env), `devtools-e2e-${stamp}.har`);
}

/**
 * HAR 1.2 document from collected entries.
 * @param {object[]} entries
 * @param {{name: string, version: string}} [creator]
 */
export function buildHar(entries, creator = { name: "devtools-e2e-browser", version: "0.1.0" }) {
  return {
    log: {
      version: "1.2",
      creator,
      entries,
    },
  };
}

/**
 * Write the HAR and return its path.
 * @param {object} har
 * @param {string} path
 */
export function writeHar(har, path) {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, JSON.stringify(har, null, 2) + "\n", { mode: 0o600 });
  return path;
}

/**
 * Enable Network on a CDP session and collect HAR entries.
 * The caller always writes the result.
 * @param {import('playwright-core').CDPSession} cdp
 */
export async function recordNetwork(cdp) {
  /** @type {Map<string, any>} */
  const byId = new Map();
  /** @type {object[]} */
  const entries = [];

  await cdp.send("Network.enable");

  cdp.on("Network.requestWillBeSent", (e) => {
    byId.set(e.requestId, {
      startedDateTime: new Date(e.timestamp * 1000).toISOString(),
      start: e.timestamp,
      request: {
        method: e.request.method,
        url: e.request.url,
        httpVersion: "HTTP/1.1",
        headers: Object.entries(e.request.headers || {}).map(([name, value]) => ({
          name,
          value: String(value),
        })),
        queryString: [],
        cookies: [],
        headersSize: -1,
        bodySize: e.request.postData ? e.request.postData.length : 0,
      },
      response: null,
      responseTime: null,
    });
  });

  cdp.on("Network.responseReceived", (e) => {
    const entry = byId.get(e.requestId);
    if (!entry) return;
    entry.response = {
      status: e.response.status,
      statusText: e.response.statusText || "",
      httpVersion: e.response.protocol || "HTTP/1.1",
      headers: Object.entries(e.response.headers || {}).map(([name, value]) => ({
        name,
        value: String(value),
      })),
      cookies: [],
      content: { size: 0, mimeType: e.response.mimeType || "" },
      redirectURL: (e.response.headers || {}).location || "",
      headersSize: -1,
      bodySize: -1,
    };
    entry.responseTime = e.timestamp;
  });

  cdp.on("Network.loadingFinished", (e) => {
    const entry = byId.get(e.requestId);
    if (!entry || !entry.response) return;
    const end = e.timestamp;
    const responseTime = entry.responseTime ?? end;
    entry.response.content.size = e.encodedDataLength || 0;
    entry.response.bodySize = e.encodedDataLength || 0;
    entries.push({
      startedDateTime: entry.startedDateTime,
      time: Math.max(0, (end - entry.start) * 1000),
      request: entry.request,
      response: entry.response,
      cache: {},
      timings: {
        send: 0,
        wait: Math.max(0, (responseTime - entry.start) * 1000),
        receive: Math.max(0, (end - responseTime) * 1000),
      },
    });
    byId.delete(e.requestId);
  });

  return {
    entries,
    async stop() {
      return entries;
    },
  };
}
