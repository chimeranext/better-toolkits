# chrome-devtools-mcp (deprecated as canonical)

**Canonical browser MCP is now `devtools-e2e-browser`.**

This folder remains only as a pointer for older docs. Do not register
`npx chrome-devtools-mcp@latest` as a second browser MCP in the same agent
session. It launches its own Chrome by default. That fights the headed CDP
singleton.

Use instead:

- Server: `devtools-e2e-browser` (`shared/mcp/devtools-e2e-browser/`)
- Lifecycle: `shared/mcp/devtools-e2e-browser/scripts/chrome-cdp-up.sh`
- Rule: headed only (never headless)
