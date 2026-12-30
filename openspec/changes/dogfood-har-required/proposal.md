# Proposal

Change ID: `dogfood-har-required`
Domain: `toolkit:make-no-mistakes`

## Why

A dogfood run showed a successful manual browser test with no browser-side
network evidence: only server logs and `curl`.
Without `Network.enable` and a HAR dump before interaction, those browser
requests cannot be reconstructed.
The owner requires the HAR always, from a headed browser, with no exceptions.

## What Changes

- `/dogfood` browser steps use `/devtools-e2e-browser` as the single stack.
- Every browser step writes a HAR (the MCP does it automatically).
- Headless is terminally prohibited.
- A browser step without a HAR is a failed verification.

## Capabilities

### Modified Capabilities

- `dogfood`: browser evidence rule.

## Impact

- Docs: `toolkits/make-no-mistakes-toolkit/references/dogfood/protocol.md`.

## Non-goals

- No change to the E2E runner protocols of other toolkits.
- No change to the MCP code (it lives in its own PR).

## Success criteria

- The protocol states the stack, the headed-only rule, and the HAR rule.
- The failure list includes a HAR-less browser step.
