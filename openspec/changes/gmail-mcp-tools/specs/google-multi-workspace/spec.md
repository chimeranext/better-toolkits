# google-multi-workspace Specification

## Purpose
Stateless viteMCP+zod MCP server that exposes Google Drive file operations
through rclone, resolving the rclone remote (Google account/workspace) per
tool call instead of fixing one remote at startup.

## ADDED Requirements

### Requirement: Gmail read operations
The server SHALL expose `gmail_profile`, `gmail_list_messages`, and
`gmail_get_message` over the Gmail API. Each tool SHALL accept an optional
`account` parameter selecting the stored OAuth token for that address.
List SHALL accept a Gmail search query (`q`), `maxResults`, and
`pageToken`. Get SHALL return metadata headers (`From`, `To`, `Subject`,
`Date`), `labelIds`, `snippet`, and `sizeEstimate`.

#### Scenario: Profile identifies the authorized account
- **WHEN** `gmail_profile` runs with a stored token for `a@example.com`
- **THEN** the result contains that email address and message/thread totals from the API

#### Scenario: Missing token fails with the setup path
- **WHEN** no token file resolves for the requested account
- **THEN** the call fails with a UserError naming the expected token path and the `gmail-auth.mjs` setup command, without any API call

### Requirement: Bounded mailbox audit
The server SHALL expose `gmail_search_summary`, which SHALL page
`messages.list` for a query up to a caller-supplied `maxMessages` cap,
fetch metadata per message, and return the fetched count, total
`sizeEstimate` bytes, per-sender counts and sizes, and the largest
messages first. The summary SHALL label byte totals as estimates.

#### Scenario: Empty result set summarizes to zero
- **WHEN** the query matches no messages
- **THEN** the summary reports count 0, total size 0, and empty sender/largest lists

#### Scenario: Sender totals come from fetched headers
- **WHEN** fetched messages carry `From` headers with display names and addresses
- **THEN** per-sender rows key on the lowercased address and sum counts and sizes per sender

### Requirement: Trash moves explicit approved ids only
The server SHALL expose `gmail_trash_messages`, which SHALL accept an
explicit non-empty array of message ids and SHALL move exactly those
messages to Trash (batchModify add `TRASH`, remove `INBOX`/`SPAM`, chunked
at 1000 ids). The tool SHALL NOT accept a search query, and the server
SHALL NOT expose permanent deletion.

#### Scenario: Batch boundary at 1000 ids
- **WHEN** 1001 ids are passed
- **THEN** the API receives two batches (1000 and 1) and the result reports 1001 trashed

#### Scenario: Empty id list is rejected before any API call
- **WHEN** `gmail_trash_messages` is called with an empty id array
- **THEN** zod validation rejects the call and no message is touched

### Requirement: Relocate messages under an explicit label
The server SHALL expose `gmail_create_label` (get-or-create by display
name, case-insensitive, idempotent) and `gmail_label_messages`, which
SHALL accept an explicit non-empty id list plus a label id or label
name, SHALL apply the label by batchModify (1000 ids per batch), and
SHALL remove `INBOX` only when the caller asks to archive. Neither
tool SHALL accept a search query.

#### Scenario: Existing label is reused, not duplicated
- **WHEN** `gmail_create_label` is called with a name that already exists in another case
- **THEN** the result returns the existing label id with `created: false` and no label is created

#### Scenario: Relocate keeps the message in the account
- **WHEN** `gmail_label_messages` runs with `removeFromInbox: true`
- **THEN** each id gains the label and loses `INBOX`, and no message moves to Trash

### Requirement: Gmail credentials stay local and out of logs
The server SHALL read the OAuth client only from
`~/.config/google-workspace/google-oauth-client.json` (or
`GOOGLE_OAUTH_CLIENT_JSON`) and refresh tokens only from files under
`~/.config/google-workspace/gmail-tokens/` (or `GMAIL_TOKEN_JSON`). The
server SHALL NOT place client secrets, access tokens, or refresh tokens in
argv, result text, or error text. The setup CLI SHALL write token files
with mode `0600` inside a `0700` directory.

#### Scenario: Errors name paths, never values
- **WHEN** the client or token file is missing or malformed
- **THEN** the UserError names the expected path and the fix, and contains no credential value

#### Scenario: Expect mismatch refuses to save under the wrong account
- **WHEN** `gmail-auth.mjs --expect a@example.com` completes consent as a different address
- **THEN** the CLI reports the mismatch and does not write the token under the expected account name
