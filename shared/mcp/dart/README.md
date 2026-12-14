# dart

Canonical SSOT entry for the `dart` MCP server (non-workspace).

- **Type:** local (external runtime binary)
- **Command:** `~/flutter/bin/dart mcp-server --force-roots-fallback` (use absolute path in replicas)
- **Auth:** none
- **SSOT:** this folder is the versioned manifest location; the runtime is the Flutter/Dart SDK binary (no ViteMCP server code vendored here).

Canonical config is defined in `shared/bootstrap/cli/lib/mcp.js` (`canonicalServers()`).
`~/.config/opencode/opencode.json` is a replica, not the source of truth.
