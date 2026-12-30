# dogfood Specification

## Requirements

### Requirement: Browser dogfood uses the headed devtools-e2e stack and always writes a HAR

For any browser step, `/dogfood` SHALL use `/devtools-e2e-browser` as the only
browser automation stack. Headless Chrome is terminally prohibited with no
bypass. Every browser step SHALL enable the Network domain over CDP and SHALL
write a HAR. A browser step without a HAR is invalid evidence and SHALL be
repeated.

#### Scenario: HAR-less browser evidence is rejected

- **WHEN** a dogfood browser step finishes and no HAR file exists
- **THEN** the verification fails as invalid evidence, and server logs or `curl` output do not substitute for it

#### Scenario: Headless attach is rejected

- **WHEN** the browser is headless or a headless environment variable is set
- **THEN** the MCP fails with `HEADED_REQUIRED`, and no browser action runs
