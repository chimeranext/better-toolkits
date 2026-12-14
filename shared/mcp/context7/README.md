# context7

Canonical SSOT entry for the `context7` MCP server (non-workspace).

- **Type:** remote (external MCP endpoint)
- **URL:** `https://mcp.context7.com/mcp`
- **Auth:** none required (anonymous rate limit). Optional `CONTEXT7_API_KEY` only when higher limits are needed.
- **SSOT:** this folder is the versioned manifest location; the runtime is the upstream Context7 remote MCP (no ViteMCP server code vendored here).

Canonical config is defined in `shared/bootstrap/cli/lib/mcp.js` (`canonicalServers()`).
`~/.config/opencode/opencode.json` is a replica, not the source of truth.
