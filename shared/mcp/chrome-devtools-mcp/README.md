# chrome-devtools-mcp

Canonical SSOT entry for the `chrome-devtools-mcp` MCP server (non-workspace).

- **Type:** local (external runtime, launched via `npx`)
- **Command:** `npx -y chrome-devtools-mcp@latest` (use absolute `npx` path in replicas)
- **Environment:** `PATH` must include the Node bin directory
- **Auth:** none
- **SSOT:** this folder is the versioned manifest location; runtime code is provided by the upstream `chrome-devtools-mcp` package (no ViteMCP server code vendored here).

Canonical config is defined in `shared/bootstrap/cli/lib/mcp.js` (`canonicalServers()`).
`~/.config/opencode/opencode.json` is a replica, not the source of truth.
