# deepwiki

Canonical SSOT entry for the `deepwiki` MCP server (non-workspace).

- **Type:** remote (external MCP endpoint)
- **URL:** `https://mcp.deepwiki.com/mcp`
- **Auth:** public endpoint for public repositories; no key in config. Private repositories stay on the Devin endpoint with an env-held key (handled outside this canonical entry).
- **SSOT:** this folder is the versioned manifest location; the runtime is the upstream DeepWiki remote MCP (no ViteMCP server code vendored here).

Canonical config is defined in `shared/bootstrap/cli/lib/mcp.js` (`canonicalServers()`).
`~/.config/opencode/opencode.json` is a replica, not the source of truth.
