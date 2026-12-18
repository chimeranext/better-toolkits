# Tasks

Change slug: `extend-secret-store-local-app-config`. No GitHub issue linked.

## 1. Protocol and example

- [x] 1.1 Extend `agent-secret-store/protocol.md` with project/local-stack profile (precedence, fail-closed, loader shape).
- [x] 1.2 Add `local-stack.example.toml` (generic project-level; no secret literals).

## 2. OpenSpec

- [x] 2.1 Add change folder with proposal, design, tasks, and delta spec.
- [x] 2.2 Run `openspec validate extend-secret-store-local-app-config` and record evidence.

## 3. Verification

- [x] 3.1 Parse example TOML with `tomllib` in a one-liner self-check.
- [x] 3.2 Confirm no `*_KEY=` credential literals in added files (grep gate).