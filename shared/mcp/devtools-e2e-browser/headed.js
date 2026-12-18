/**
 * Headed-only gate for devtools-e2e-browser.
 * Headless Chrome is forbidden. E2E must stay visible.
 */

const HEADLESS_ENV_KEYS = [
  "HEADLESS",
  "CHROME_HEADLESS",
  "HEADLESS_CHROME",
  "BROWSER_HEADLESS",
  "PLAYWRIGHT_HEADLESS",
  "PUPPETEER_HEADLESS",
];

const HEADLESS_FLAG_RE = /(?:^|[\s=])(--headless)(?:[=:][\w-]+)?\b/i;

/**
 * True when a string looks like a headless launch request.
 * @param {string} text
 */
export function mentionsHeadlessFlag(text) {
  if (!text || typeof text !== "string") return false;
  return HEADLESS_FLAG_RE.test(text);
}

/**
 * Reject env that asks for headless. Call at every tools/call.
 * @param {NodeJS.ProcessEnv} [env]
 * @throws {{ message: string }}
 */
export function assertHeadedEnv(env = process.env) {
  for (const key of HEADLESS_ENV_KEYS) {
    const raw = env[key];
    if (raw == null || String(raw).trim() === "") continue;
    const v = String(raw).trim().toLowerCase();
    if (v === "0" || v === "false" || v === "no" || v === "headed") continue;
    const err = new Error(
      `${key}=${raw} is forbidden: devtools-e2e-browser requires a visible (headed) Chrome. Unset ${key} or set it to 0/false.`,
    );
    err.code = "HEADED_REQUIRED";
    throw err;
  }
}

/**
 * Reject argv / chrome flags that enable headless.
 * @param {string[]} args
 */
export function assertHeadedArgs(args = []) {
  const joined = args.join(" ");
  if (mentionsHeadlessFlag(joined)) {
    const err = new Error(
      `Headless Chrome flags are forbidden (${joined}). Launch with a visible window only.`,
    );
    err.code = "HEADED_REQUIRED";
    throw err;
  }
}

/**
 * Reject a User-Agent that proves the attached browser is headless.
 * @param {string} userAgent
 */
export function assertHeadedUserAgent(userAgent) {
  if (!userAgent) return;
  if (/HeadlessChrome/i.test(userAgent)) {
    const err = new Error(
      "Attached Chrome reports HeadlessChrome in the User-Agent. Reconnect to a headed instance (see scripts/chrome-cdp-up.sh).",
    );
    err.code = "HEADED_REQUIRED";
    throw err;
  }
}
