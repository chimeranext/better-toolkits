# Tasks

## 1. Gmail module (`gmail.js`)

- [x] 1.1 Pure helpers: `extractSender(fromHeader)`, `summarizeMessages(entries)` (count, total bytes, by-sender, largest), `chunkIds(ids, size)`, `buildTrashBatches(ids)` (batchModify bodies), `resolveGmailTokenPath({account, env, tokensDir})`, `parseOAuthClient(json)` (installed shape)
- [x] 1.2 Client factory `createGmailClient({account, env})` using `googleapis` OAuth2 + refresh token from the token file; missing files raise `UserError` naming the path and the setup command, with no secret values in the message
- [x] 1.3 Operations over an injected client: `getProfile`, `listMessagesPage`, `getMessageMetadata`, `searchSummary` (bounded paging + metadata reduction), `trashMessages` (chunked batchModify, or per-message trash fallback if the installed client lacks batchModify — verify against installed types first)
- [x] 1.4 Quota pacing and backoff (added after live dogfood hit `Units per minute per user`): minute-window budget in `searchSummary` (list=5, metadata get=20, limit 6000/min/user), truncated exponential backoff on quota errors in all operations, metadata concurrency 3
- [x] 1.5 Label relocation ops (added for factura reubicación): `listLabels`/`createLabel`/`getOrCreateLabel`, `buildLabelBatches`, `labelMessages` (batchModify add label, optional INBOX removal), tools `gmail_create_label` + `gmail_label_messages`, fake-client tests

## 2. Server registration (`server.js`)

- [x] 2.1 Register `gmail_profile`, `gmail_list_messages`, `gmail_get_message`, `gmail_search_summary`, `gmail_trash_messages` with zod schemas mirroring the existing style; optional `account` on each; id array `.min(1)` on trash
- [x] 2.2 Update the header comment (tools list, Gmail credentials paragraph that does not contradict the Drive no-injection rule)

## 3. Setup CLI (`gmail-auth.mjs`)

- [x] 3.1 Loopback OAuth flow: ephemeral port on 127.0.0.1, consent URL printed (+ `xdg-open` attempt), code exchange, token write with dir `0700` / file `0600`, `--expect <email>` profile check before save, `--account`, `--client` flags
- [x] 3.2 Google Cloud prerequisite documented in `--help` output and README: enable Gmail API on the client's project, Desktop-app client type

## 4. Tests and packaging

- [x] 4.1 `test/gmail.test.js`: sender extraction, summary math (zero entries, unknown sender, largest ordering), chunking boundaries (1000/1001), trash batch bodies, token path precedence, missing-token error text contains no dummy secret, `searchSummary` + `trashMessages` against a fake client recording calls
- [x] 4.2 Add `googleapis` to `package.json`, regenerate lockfile with `npm install`, run folder tests plus existing `server.test.js`; all green with no network token
- [x] 4.3 README: Gmail section (prerequisite, setup command, tools, safety model: audit → approved ids → trash → owner empties Trash → quota recheck)

## 5. Dogfood (real account, owner present)

- [ ] 5.1 Owner runs `gmail-auth.mjs --expect lapc20081996@gmail.com`; `gmail_profile` returns that exact address
- [ ] 5.2 Read-only audits: `is:unread`, `larger:10M`, `is:unread larger:5M`, `older_than:2y larger:5M` — counts, sizes, top senders recorded from tool output
- [ ] 5.3 Owner approves exact batches; trash only those ids; re-run the same audits and record the count drop
- [ ] 5.4 Owner empties Trash in Gmail UI; quota before/after recorded from the owner's storage page
- [ ] 5.5 Sync the installed copy (`~/.local/share/better-toolkits/mcp/google-workspace-apps/`) from this folder + `npm ci`; confirm the live MCP server starts with the new tools in a fresh session

## 6. Publish

- [ ] 6.1 Commit in logic groups (CvC messages, STE prose gate), push branch `feat/google-workspace-gmail-tools`, open draft PR against `dev` with `Fixes` context and the dogfood numbers; HITL merge, then remove the worktree
