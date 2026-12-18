# devtools-e2e-browser delta

## ADDED Requirements

### Requirement: A command exposes the headed browser workflow

The repo SHALL provide `/devtools-e2e-browser` as a thin command whose body is a
title, the hard rule, and one pointer to
`shared/bootstrap/references/devtools-e2e-browser/protocol.md` (protocol SSOT).

#### Scenario: Command resolves the protocol

- **WHEN** an agent runs `/devtools-e2e-browser`
- **THEN** it reads the protocol and follows the preflight before any tool call

### Requirement: Headless Chrome is terminally prohibited

The MCP SHALL reject headless Chrome with no opt-out: truthy headless
environment variables, any `--headless` flag form, and a `HeadlessChrome`
User-Agent.
The browser SHALL be visible for every E2E run.

#### Scenario: Headless request is rejected

- **WHEN** a caller sets `HEADLESS_CHROME=true`, passes `--headless=0`, or attaches to a browser whose User-Agent contains `HeadlessChrome`
- **THEN** the call fails with a `HEADED_REQUIRED` error and no browser action runs
