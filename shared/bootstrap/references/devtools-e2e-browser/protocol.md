# /devtools-e2e-browser — protocol SSOT

Headed-only browser E2E over a single shared CDP endpoint.
MCP server: `shared/mcp/devtools-e2e-browser/`.

## Terminal prohibition

**Headless Chrome is terminally prohibited.** The browser must always be
visible. There is no opt-out, no override, and no "just this once".

- No environment variable enables it.
  `HEADLESS`, `CHROME_HEADLESS`, `HEADLESS_CHROME`, `BROWSER_HEADLESS`,
  `PLAYWRIGHT_HEADLESS`, and `PUPPETEER_HEADLESS` are rejected when set to a
  truthy value.
- No flag enables it: `--headless`, `--headless=new`, `--headless=old`,
  `--headless=chrome`, and numeric forms are rejected.
- No User-Agent bypass exists: a browser reporting `HeadlessChrome` is
  rejected on every call.
- A request that cannot run headed is a failed request, not a reason to
  relax the rule.
  Fix the environment and retry.

The gate lives in code, not only here: `headed.js` (env, argv, User-Agent),
`cdp.js` (`withCdpPage` asserts before every call), `server.js`
(`browser_status`), and `scripts/chrome-cdp-up.sh` (flags and started-browser
verification). Tests: `test/headed.test.js`.

## Network evidence: HAR is mandatory

Every browser attach enables the **Network** domain over CDP on the headed
Chrome and writes a **HAR** file. No exceptions.

- The MCP does this automatically in `withCdpPage` (`cdp.js` + `har.js`).
  A caller cannot disable it.
- Default path: `$XDG_STATE_HOME/devtools-e2e/har/devtools-e2e-<timestamp>.har`
  (`~/.local/state/...` when `XDG_STATE_HOME` is unset).
  Override the directory with `DEVTOOLS_E2E_HAR_DIR`.
  The default is harness-neutral: it belongs to no harness directory.
- Files are mode `0600`.
- If a request needs browser evidence and there is no HAR, the run is
  invalid. Repeat it.
- The HAR is the browser-side record. Server logs and `curl` do not
  replace it.

## Preflight

1. Start or reuse the shared headed Chrome:
   `bash shared/mcp/devtools-e2e-browser/scripts/chrome-cdp-up.sh`
   (idempotent, `flock` singleton. Default CDP `http://127.0.0.1:9222`.)
2. Call `browser_status`.
   A visible window must exist.
   `headed: true` and a non-`HeadlessChrome` browser string are required.
3. If another MCP (Playwright, chrome-devtools) also starts Chrome, disable
   it for this run. One browser automation stack per run.

## Tools

| Tool | Use |
|---|---|
| `browser_status` | Prove the headed CDP endpoint is reachable |
| `browser_tabs` | List tabs |
| `browser_navigate` | Open a URL in the shared browser |
| `browser_snapshot` | Read the page (accessibility/text) |
| `browser_screenshot` | Capture pixels as evidence |
| `browser_evaluate` | Run page JS |

Each call reconnects over CDP, acts, and disconnects the client.
The Chrome process stays up and owned by `chrome-cdp-up.sh`.

## Failure handling

| Error | Meaning | Action |
|---|---|---|
| `HEADED_REQUIRED` | Headless env, flag, or User-Agent detected | Unset the variable or fix the browser. Never bypass |
| CDP HTTP error | No browser at `BROWSER_CDP_URL` | Run `chrome-cdp-up.sh`, then retry |
| Two automation windows | A second MCP started its own Chrome | Disable the other MCP for the run |

## Stop Chrome

`bash shared/mcp/devtools-e2e-browser/scripts/chrome-cdp-down.sh` when the run
ends. Never leave an orphan browser.

## Evidence

A headed run records: `browser_status` output, the URL under test, the HAR
path, a screenshot path, and the final assertion. The HAR proves what the
browser requested. The screenshot proves the session was visible and real.
