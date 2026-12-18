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

### Requirement: Every browser attach writes a HAR

The MCP SHALL enable the Network domain over CDP and SHALL write a HAR file
for every attach to the headed browser. It SHALL NOT provide a way to
disable this. The default directory is `$XDG_STATE_HOME/devtools-e2e/har`
(`~/.local/state/devtools-e2e/har` when unset), overridable with
`DEVTOOLS_E2E_HAR_DIR`, and files SHALL be mode `0600`.

#### Scenario: HAR exists after a call

- **WHEN** any browser tool call completes
- **THEN** a HAR file exists for that attach and its path is logged on stderr

#### Scenario: No HAR means invalid evidence

- **WHEN** a run needs browser evidence and no HAR file exists
- **THEN** the protocol declares the run invalid and requires a repeat
