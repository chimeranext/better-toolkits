# Design

## Context

Current state (`shared/mcp/google-workspace-apps/server.js`): a stateless
viteMCP+zod server over rclone with five Drive tools, per-call remote and
workspace-alias resolution, and credentials that live only in `rclone.conf`
sections. The header records a live finding: forcing the legacy
`google-oauth-client.json` client into rclone breaks refresh for tokens
issued under a different client, so that file is not read for Drive.

Observed limits that shape this design (all verified on 2026-12-14):

- The MCP tool catalog has no Gmail operation. Drive quota for the one
  configured remote was 3.944 GiB used of 15 GiB, so a full Gmail quota
  cannot be explained or fixed from Drive alone.
- Google rejected interactive sign-in from the automated Chrome profile
  ("browser may not be secure"). Any browser-driven Gmail path is blocked
  at the identity layer, not at the UI layer.
- A Desktop OAuth client already exists locally at
  `~/.config/google-workspace/google-oauth-client.json` (id and secret
  present, values never read into logs or repo files). A new Gmail token
  issued under that same client is consistent: the earlier breakage came
  from mixing clients across token issuers, which this design avoids by
  issuing the Gmail token under the client that will refresh it.

## Goals / Non-Goals

**Goals:**

- Give an agent exact, bounded evidence about a mailbox: profile totals,
  query counts, size totals, per-sender counts, largest messages.
- Let a human approve exact message id batches, then move only those ids
  to Trash, then re-run the same audit to prove the count dropped.
- Keep every secret out of the repo, argv, logs, and MCP config. Tokens
  live under `~/.config/google-workspace/gmail-tokens/` with mode `0600`.
- Reuse the installed server shape: viteMCP + zod, per-call account
  selection, `UserError` text that names the missing piece and the fix.

**Non-Goals:**

- Sending, composing, or drafting mail.
- Permanent deletion (`messages.delete` / `batchDelete`). Freeing quota
  after trashing is a manual Trash-empty step in the Gmail UI, done by the
  account owner. A future change may revisit this with its own review.
- Label management, filters, watch/push notifications, attachments download.
- Any change to Drive tools, rclone resolution, or workspace aliases.
- Browser automation against Gmail. It is blocked by Google and brittle.

## Decisions

### D1: Official client library, structural injection for tests

Use the `googleapis` package (the official Node client; Context7 /
googleapis/google-api-nodejs-client documents `users.messages.list` with
`q`/`pageToken`/`maxResults`, `users.messages.get` with `format=metadata`,
and OAuth2 `generateAuthUrl`/`getToken` with `access_type: "offline"`).

All Gmail operations take a `client` object structurally (only the methods
used are required). Unit tests inject a fake client; no test touches the
network or a real token. The factory that builds the real client is the
only code that reads credential files.

### D2: Scope `gmail.modify`, trash only

Request exactly one scope:
`https://www.googleapis.com/auth/gmail.modify`. It covers read metadata,
search with `q` (the metadata-only scope cannot run `q` per the client
docs), and label changes used to trash.

Trashing uses `users.messages.batchModify` with
`addLabelIds: ["TRASH"]` and `removeLabelIds: ["INBOX", "SPAM"]`, chunked
at 1000 ids per call (the API batchModify limit; verified against the
installed client types during apply). If the installed client lacks
`batchModify`, the fallback is per-message `users.messages.trash`. Either
way the tool accepts an explicit id array only — never a query — so the
ids a human approved are the ids that move. Query-to-ids expansion happens
in the read-only audit step, which returns ids for review.

### D3: Audit before mutation, in one bounded tool

`gmail_search_summary` pages `messages.list` up to a caller cap
(`maxMessages`, hard ceiling in code), fetches metadata for each id, and
reduces to `{count, totalSizeBytes, bySender, largest}`. Pure reduction
lives in `summarizeMessages()` so tests pin the math without a client.
`resultSizeEstimate` from list is reported as an estimate only; counts
from fetched metadata are the auditable numbers.

Metadata fetch uses `format: "metadata"` with headers `From`, `To`,
`Subject`, `Date`. Sender key is the lowercased address inside `<...>`
when present, else the trimmed raw header, else `(unknown)`.

Quota handling (observed live 2026-12-14, values per the Gmail API quota
reference): the per-minute-per-user budget is 6,000 units; `messages.list`
costs 5 and a metadata `messages.get` costs 20, so a 500-message audit
needs ~10,000 units and cannot fit in one minute. `searchSummary`
therefore charges each call against a minute-window budget and sleeps to
the next window instead of spending failed calls, concurrency is 3 by
default, and every operation wraps quota errors (403 quota / 429) in
truncated exponential backoff per Google guidance.

### D4: One token file per account, loopback setup CLI

Token resolution order per call: `GMAIL_TOKEN_JSON` env, then
`gmail-tokens/<account>.json` when `account` is passed, then
`gmail-tokens/default.json`, then the single `*.json` file in the tokens
directory. Errors name the expected path and the setup command.

`gmail-auth.mjs` runs an HTTP listener on `127.0.0.1` with an ephemeral
port, prints the consent URL, tries `xdg-open`, waits for the code,
exchanges it, and writes the token (mode `0600`, directory `0700`).
Flags: `--expect <email>` (after authorization, fetch the profile and
refuse to save under the wrong account name when it differs),
`--account <email>` (override the file name), `--client <path>`.
Consent happens in the user's normal browser — the path Google does not
reject — and `prompt: "consent"` guarantees a fresh refresh token.

Client identity: `~/.config/google-workspace/google-oauth-client.json`,
shape `{installed: {client_id, client_secret, ...}}`. Setup docs must state
the one-time Google Cloud prerequisites in console order (per the Gmail
Node.js quickstart and the OAuth consent guide, reviewed 2026-12-14):
configure the consent screen first (Branding, Audience, Finish with the
User Data Policy agreement); for a personal `@gmail.com` account choose
Audience = External, add the owner as a test user while Testing, and list
only the `gmail.modify` scope under Data Access; enable the Gmail API on
the project; create a Desktop-app client — ticking "Use this client for an
AI-powered agent" at creation when an agent will use it (that choice
cannot change later, so the MCP may need its own client). Without the
Gmail API enabled the token call fails with a Google error that the CLI
surfaces bounded, which is the correct signal.

### D5: Tool surface stays small and namespaced

New tools: `gmail_profile`, `gmail_list_messages`, `gmail_get_message`,
`gmail_search_summary`, `gmail_trash_messages`. All accept optional
`account`. None accepts a shell string, a file path, or a query that
mutates. `gmail_trash_messages` requires a non-empty id array
(zod `.min(1).max(1000)` per call; the tool chunks larger arrays
internally and reports totals per chunk).

## Risks

- Consent screen in `Testing` mode expires refresh tokens after 7 days
  (documented client behavior). Mitigation: README instructs publishing
  the OAuth app or re-running `gmail-auth.mjs`; failure surfaces as a
  Google auth error, never as silent wrong data.
- `sizeEstimate` is an estimate. The audit reports it as such; sender and
  count evidence does not depend on byte-exact sizes.
- Trashed mail still counts against quota until Trash is emptied. The
  README and the dogfood report must say this plainly; the verification
  step is the owner's quota number after emptying Trash.
- API quota: list/get calls are metered per user. Bounded caps and paging
  in the summary tool keep one audit well inside limits; sequential reads
  with small internal batches avoid bursts.

### D6: Label relocation reuses batchModify

Relocating mail to a dedicated label (for example, every `factura`
message to `Facturas`) needs label create/apply without deletion.
`getOrCreateLabel` lists labels and creates by exact case-insensitive
name when missing; `labelMessages` applies one label by batchModify
(50 units per 1,000 ids, same quota path as trash) and removes `INBOX`
only when the caller asks to archive. Messages stay in the account:
relocation organizes, it does not free quota. Both tools take explicit
id lists only, same rule as trash.
