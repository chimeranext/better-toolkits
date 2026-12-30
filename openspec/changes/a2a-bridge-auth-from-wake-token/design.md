# Design

## Context

See proposal.md - Why. Current state: `a2a-bridge` resolves outbound auth through `authHeaders()`, which reads `$A2A_AUTH_HEADERS_JSON` or the env var named by the TOML key `auth_headers_env`, expecting a JSON object of headers. That JSON was stored in `~/.agents/secrets.env` under a `%HOSTNAME%_...` key, which the secrets env parser ignores (it only accepts bare env var names). The receiving server's wake token (`A2A_WAKE_TOKEN`) already exists and is compared against the `x-a2a-wake-token` header presented by peers.

## Goals / Non-Goals

**Goals:**
- Outbound requests from the bridge carry the `x-a2a-wake-token` header, built from the `A2A_WAKE_TOKEN` secret (same token value).
- The secrets env parser rejects JSON values; only bare values are loadable.

**Non-Goals:**
- No generic header injection (bearer, API key, tunnel service token).
- No multiple auth headers; the wake token is the only derived outbound auth in this PoC.

## Decisions

- Derive the outbound auth header from the resolved `A2A_WAKE_TOKEN` secret via the existing `readSecretFromEnv` helper; if the secret is unset, no auth header is set (requests proceed unauthenticated, as before).
- `parseSecretsEnv` throws when a value starts with `{` or `[`; violations fail loudly instead of being silently skipped.
- Remove `auth_headers_env` from the bridge TOML schema and from `a2a-bridge.example.toml`; the TOML keeps `peer_url`, `self_url`, `timeout_ms`, `model`, `supports_image_input`, `peer_supports_image_input`.

## Risks / Trade-offs

- A peer that requires headers other than the wake token loses them → out of scope for this PoC.
- If `A2A_WAKE_TOKEN` is missing, outbound calls carry no auth → the peer may reject them; acceptable because the wake token is required for wake mode.

## Migration Plan

1. Remove the JSON entry from `~/.agents/secrets.env`; ensure `A2A_WAKE_TOKEN=<token>` is present (the bare token, same value as the one previously embedded in the JSON).
2. Remove `auth_headers_env` from `~/.agents/a2a-bridge.toml` and from `a2a-bridge.example.toml`.
3. Update `bridge/server.js`: delete `authHeaders()`; add `wakeTokenAuthHeaders()` built from the resolved `A2A_WAKE_TOKEN`; replace its uses.
4. Update `parseSecretsEnv` in `shared/mcp/lib/secrets-env.js` to reject JSON values.
5. Update bridge tests and docs.
