# Tasks

- [x] Update `parseSecretsEnv` in `shared/mcp/lib/secrets-env.js` to reject any line whose value parses as JSON.
- [x] Remove `auth_headers_env` from `shared/mcp/vite-mcp-stateless/bridge/server.js` and the bridge TOML schema.
- [x] Derive outbound auth headers in the bridge from the `A2A_WAKE_TOKEN` secret (header `x-a2a-wake-token: <token>`).
- [x] Remove `auth_headers_env` from `shared/mcp/vite-mcp-stateless/bridge/a2a-bridge.example.toml` and `~/.agents/a2a-bridge.toml`.
- [x] Remove the JSON entry from `~/.agents/secrets.env`; ensure `A2A_WAKE_TOKEN=<token>` is present.
- [x] Update `shared/mcp/vite-mcp-stateless/bridge/test/server.test.js`.
- [x] Update `shared/mcp/vite-mcp-stateless/README.md`.
