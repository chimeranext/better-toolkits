# A2A Bridge Auth from Wake Token Specification

## Purpose
The `a2a-bridge` component authenticates outbound requests for the A2A (application-to-app) flow by deriving its auth headers from the `A2A_WAKE_TOKEN` environment variable (the wake token). It also enforces that every secret read from the environment is stored as a bare value: any environment line whose value parses as JSON must cause the parser to fail and must not load the JSON value.

## Requirements
- R1: Secrets env values are bare secrets.
- R2: Bridge outbound auth derives from the wake token secret.

### Requirement: R1 — Secrets env values are bare secrets
#### Scenario: Line with a value starting with `{` or `[`
- **WHEN** a secrets env line has a value that starts with `{` or `[` THEN the parser FAILS and the JSON value is NOT loaded.
- **WHEN** a secrets env line's value begins with `{` OR `[` THE PARSER MUST REJECT IT AND NOT LOAD THE JSON.

#### Scenario: Line with a plain value
- **WHEN** a secrets env line has a plain value THEN the parser LOADS IT AS A BARE SECRET.

### Requirement: R2 — Outbound auth derived from the wake token secret
#### Scenario: Wake token resolves to a token
- **WHEN** `A2A_WAKE_TOKEN` resolves TO A TOKEN THEN EACH OUTBOUND REQUEST CARRIAGES THE HEADER `x-a2a-wake-token: <token>`.
- **WHEN** `A2A_WAKE_TOKEN` DOES NOT RESOLVE THEN OUTBOUND REQUESTS CARRY NO AUTH HEADERS.
