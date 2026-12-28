# A2A Bridge Specification

## Purpose
The A2A bridge stack provides a local MCP (stdio) adapter for OpenCode to call A2A peers, and a live inbox view for A2A activity. Outbound A2A auth is derived from a local wake token secret; secrets env values remain bare values (never JSON).

## Requirements
- R1: Secrets env values are bare secrets.
- R2: Bridge outbound auth derives from the wake token secret.
- R3: The A2A inbox viewer shows conversation turns and direction.

### Requirement: R1 — Secrets env values are bare secrets
#### Scenario: Line with a JSON value
- **WHEN** a secrets env line has a value that starts with `{` or `[` THEN the parser SHALL fail and SHALL NOT load the JSON value.

#### Scenario: Line with a plain value
- **WHEN** a secrets env line has a plain value THEN the parser SHALL load it as a bare secret.

#### Scenario: Hostname-keyed wake token key
- **WHEN** the secrets env contains `%HOSTNAME%_MCP_A2A_WAKE_TOKEN=<token>` THEN the bridge SHALL read the token by that fixed hostname-keyed name via a manual scan (not by generic JSON parsing).

### Requirement: R2 — Outbound auth derived from the wake token secret
#### Scenario: Wake token resolves to a token
- **WHEN** the wake token resolves to a token THEN each outbound request SHALL carry the configured auth header (`auth_header_name`, default `X-A2-Wake-Token`) with value rendered from `auth_header_value_template` (`{token}` placeholder).

#### Scenario: Wake token does not resolve
- **WHEN** the wake token does not resolve THEN outbound requests SHALL carry no auth headers.

### Requirement: R3 — A2A inbox viewer shows conversation turns and direction
#### Scenario: Render completed conversation
- **WHEN** the inbox source contains an `a2a.task.completed` activity entry THEN the viewer SHALL render an inbound turn (input) and an outbound turn (reply) with explicit direction labels.

#### Scenario: Render spawned or refused wake
- **WHEN** the inbox source contains `a2a.wake.spawned` or `a2a.wake.refused` THEN the viewer SHALL render an inbound turn with explicit direction and refusal reason when present.

#### Scenario: Source is selectable
- **WHEN** the viewer is started THEN it SHALL read the inbox source from an argument (file path or HTTP/HTTPS URL) and MAY default to a live server status URL.

#### Scenario: Clear local view
- **WHEN** the operator presses the clear-view key THEN the viewer SHALL clear the local rendered inbox state so the view starts clean.
