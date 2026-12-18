# Evidence — dogfood-har-required

Date: 2026-12-17
Worktree: `.agents/worktrees/dogfood-e2e` · Branch: `feat/dogfood-e2e-bootstrap-hygiene` (PR #272)

## What was observed

A successful manual browser test reported only Medusa server logs and `curl`
output. It captured no browser network record.

## Commands and results

| Command | Result |
|---|---|
| `openspec validate dogfood-har-required` | see the run log |

## Honest limits

- This is a documentation change. No browser ran for it.
- The enforcing code (MCP HAR capture, headed gate) lives in PR #271.
