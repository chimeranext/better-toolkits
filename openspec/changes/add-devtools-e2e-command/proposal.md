# Proposal

Change ID: `add-devtools-e2e-command`
Domain: `area:meta`

## Why

The `devtools-e2e-browser` MCP shipped without a slash command.
Agents reached it only by tool name, and the headed-only rule lived in the
README and the code.
The owner requires a visible browser, always, and a command that states the
terminal prohibition.

## What Changes

- Add `/devtools-e2e-browser` as a thin command entry.
- Add its protocol SSOT with the terminal prohibition, preflight, tools,
  failure handling, and evidence rules.
- Harden the headed gate: reject `HEADLESS_CHROME` and `BROWSER_HEADLESS`, and
  reject any `--headless` value form, not only the known ones.
- Extend the gate tests.

## Capabilities

### Modified Capabilities

- `devtools-e2e-browser`: command surface plus a stricter headed gate.

## Impact

- Docs and commands under `shared/bootstrap/`.
- Code in `shared/mcp/devtools-e2e-browser/`.

## Non-goals

- No change to the CDP attachment model.
- No opt-out or override for headless, by design.

## Success criteria

- `/devtools-e2e-browser` exists as a command and points at the protocol.
- The protocol states the prohibition and its enforcement points.
- `npm test` in the MCP folder passes with the new cases.
