# Tasks

## 1. Credential resolution (mirror Linear)

- [x] 1.1 Add `credentialsFile()` (`NOTION_CREDENTIALS_FILE` override, default `~/.config/notion/credentials.toml`) and `loadNotionCredentials()` flat parser
- [x] 1.2 Add `resolveNotionKey(workspace)`: explicit workspace -> `NOTION_API_KEY` env -> TOML default -> UserError naming env var and file; unknown workspace lists alias names only
- [x] 1.3 Thread `workspace` through `token()`, `api()`, `paged()`, `listChildren()`, `queryDb()`, and `fetchTree()` options

## 2. Tools and docs

- [x] 2.1 Add optional `workspace` parameter to `fetch_tree` and `query_database`; bump server and package versions to `0.2.0`
- [x] 2.2 README: multi-workspace TOML setup (one integration per workspace, invite each to its pages), resolution order, legacy env fallback

## 3. Tests and verification

- [x] 3.1 Add resolution tests mirroring Linear (explicit wins, env wins over default, toml default, unknown lists names without values, missing-all error) plus mocked-fetch header proof
- [x] 3.2 Run folder tests (`node --test test/`) and server start check from this worktree
- [x] 3.3 Dogfood: sync folder to the installed destination, restart-check via direct module resolution call for `workspace` selection (no real token in chat or logs)

## 4. Publish

- [ ] 4.1 Commit in logic groups (CvC, STE gate), push `feat/notion-multi-workspace`, open draft PR to `dev`; HITL merge, then remove this worktree
