# Tasks

## 1. Remove the repo override

- [x] 1.1 Delete root `opencode.json` (contains only `mcp.servers`)
- [x] 1.2 Confirm no generator or doc asserts the repo-root registration (bootstrap lib, setup adapter docs)

## 2. Verify

- [x] 2.1 Catalog check passes; JSON configs at root remain valid where present
- [x] 2.2 From this worktree, the installed google MCP server starts (global registration path proof) and `opencode.json` absence is confirmed
- [x] 2.3 Bootstrap CLI tests that touch MCP registration pass, when runnable offline

## 3. Publish

- [ ] 3.1 Commit in logic groups (CvC, STE gate), push `feat/drop-repo-mcp-override`, open draft PR to `dev`; HITL merge, then remove this worktree
