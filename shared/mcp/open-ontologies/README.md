# open-ontologies

Canonical SSOT entry for the `open-ontologies` MCP server (non-workspace).

- **Type:** local (external runtime binary)
- **Command:** `~/.local/bin/open-ontologies serve` (use absolute path in replicas)
- **Auth:** none
- **SSOT:** this folder is the versioned manifest location; the runtime is the installed `open-ontologies` binary (no ViteMCP server code vendored here).

Canonical config is defined in `shared/bootstrap/cli/lib/mcp.js` (`canonicalServers()`).
`~/.config/opencode/opencode.json` is a replica, not the source of truth.
