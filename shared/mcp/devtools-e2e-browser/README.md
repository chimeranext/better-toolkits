# @chimeranext/devtools-e2e-browser

Local, **stateless** ViteMCP server (stdio) for **headed** Chrome E2E over a
shared CDP endpoint. One visible browser. Never headless.

## Why

Playwright MCP and `chrome-devtools-mcp` each launch their own Chrome by
default. Agents that use both open two automation windows and break local
dogfood. This server **attaches** to one headed Chrome via `BROWSER_CDP_URL`
(default `http://127.0.0.1:9222`).

## Headed-only (hard rule)

- Forbidden: `HEADLESS=1`, `CHROME_HEADLESS`, `--headless`, `--headless=new`
- Forbidden: attach to a browser whose User-Agent contains `HeadlessChrome`
- Required: a visible Chrome window for every E2E / dogfood session

This matches make-no-mistakes Tier 1 (`block-playwright-headless`).

## Lifecycle (MfS)

```bash
bash shared/mcp/devtools-e2e-browser/scripts/chrome-cdp-up.sh
# MCP tools attach to BROWSER_CDP_URL
bash shared/mcp/devtools-e2e-browser/scripts/chrome-cdp-down.sh
```

The MCP process does **not** own Chrome. Scripts own the singleton (`flock`).

## Environment

| Var | Default | Meaning |
| --- | --- | --- |
| `BROWSER_CDP_URL` | `http://127.0.0.1:9222` | CDP HTTP endpoint |
| `BROWSER_CDP_PORT` | `9222` | Port for up/down scripts |
| `BROWSER_CDP_USER_DATA_DIR` | `~/.cache/devtools-e2e-browser/chrome-profile` | Chrome profile |

## Tools

| Tool | Role |
| --- | --- |
| `browser_status` | CDP reachability + headed check |
| `browser_tabs` | List open tabs |
| `browser_navigate` | Goto URL (Playwright over CDP) |
| `browser_snapshot` | Page text / aria snapshot |
| `browser_screenshot` | PNG (base64) |
| `browser_evaluate` | JS expression in page |

## Setup

```bash
cd shared/mcp/devtools-e2e-browser
npm ci
npm test
npm start
```

## Registration

Canonical key: **`devtools-e2e-browser`** (non-workspace). Replaces the default
launch-own-Chrome `chrome-devtools-mcp` entry in `canonicalServers()`.
