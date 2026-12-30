# Proposal

## Why

The a2a-bridge currently resolves outbound auth headers from a JSON secret stored in the secrets env (`A2A_PEER_AUTH_HEADERS_JSON` = `{"X-A2A-Wake-Token":"<token>"}`). That design forces JSON values into the secrets env, while the secrets env parser only accepts bare env var names. The redesign removes the JSON storage: the bridge derives the outbound `x-a2a-wake-token` header from the `A2A_WAKE_TOKEN` secret at runtime, and the secrets env parser rejects JSON values.

## What Changes

- **BREAKING**: the a2a-bridge no longer reads `A2A_PEER_AUTH_HEADERS_JSON` or the TOML `auth_headers_env`; outbound requests carry the `x-a2a-wake-token` header built from the `A2A_WAKE_TOKEN` secret.
- `parseSecretsEnv` rejects any secrets env line whose value parses as JSON (starts with `{` or `[`).
- The secrets env must not contain JSON values; the `A2A_PEER_AUTH_HEADERS_JSON` entry is removed.

## Capabilities

### New Capabilities

- shared-mcp/a2a-bridge: a2a-bridge outbound auth derivation and secrets env parsing rules.

### Modified Capabilities

(none)

## Impact

- `shared/mcp/lib/secrets-env.js` (parseSecretsEnv)
- `shared/mcp/vite-mcp-stateless/bridge/server.js` (authHeaders removal, wake token header derivation)
- `shared/mcp/vite-mcp-stateless/bridge/a2a-bridge.example.toml` (remove `auth_headers_env`)
- `~/.agents/a2a-bridge.toml` (machine config; remove `auth_headers_env`)
- `~/.agents/secrets.env` (remove the JSON entry; ensure `A2A_WAKE_TOKEN` is set)
- `shared/mcp/vite-mcp-stateless/bridge/test/server.test.js`
- Documentation in `shared/mcp/vite-mcp-stateless/README.md`
