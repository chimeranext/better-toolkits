# mcp-pool-healthcheck Specification

## Purpose
One shared process per canonical local MCP server, plus a local
gate that fails when any server reports Error.

## ADDED Requirements

### Requirement: Canonical local servers are pooled
Every canonical registration with `type: "local"` written by the
bootstrap CLI and the OpenCode installer SHALL carry `pool: true`,
so one process serves every directory on the machine for that
server.

#### Scenario: Two sessions share one process
- **WHEN** sessions in two different worktrees both use the google MCP server
- **THEN** they share one pooled connection started from the same installed command

### Requirement: Dead servers fail the local gate
`shared/scripts/check-mcp-status.sh` SHALL exit 1 and name the
failing servers when `opencode mcp list` reports `Error` for any
server. It SHALL exit 0 (with a warning) when a server only needs
authentication, and exit 0 when `opencode` is not installed.

#### Scenario: Error line blocks push
- **WHEN** the list output contains a server with `Error` status
- **THEN** the check exits 1 and prints the offending lines plus the remedy (fix resolution source, reconnect in `/mcps` or restart the session)

#### Scenario: Auth pending does not block
- **WHEN** the only non-connected server reports `needs authentication`
- **THEN** the check warns and exits 0

#### Scenario: Session down still probes binaries
- **WHEN** no OpenCode session or background service is running
- **THEN** the check still spawn-probes every installed workspace server with a closed stdin and fails naming any server that does not start cleanly

### Requirement: Dead-server rule documented in SSOT
The agent profile SSOT SHALL state that local servers spawn per
directory, lazy-reconnect on next tool call only when their resolved
command works, and that `Error` status is a Jidoka stop at the
resolution source rather than a reason to retry blindly.

#### Scenario: Agent finds the rule without asking
- **WHEN** an agent reads the profile credential section
- **THEN** it finds the pool semantics and the check script path without searching the repo
