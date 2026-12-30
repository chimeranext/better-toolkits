# google-multi-workspace Specification

## Purpose

Stateless viteMCP+zod MCP server that exposes Google Drive file operations
through rclone, resolving the rclone remote (Google account/workspace) per
tool call instead of fixing one remote at startup.

## Requirements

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

### Requirement: Per-call remote resolution

Each tool SHALL accept an optional `remote` parameter (zod string matching
`^[A-Za-z0-9_-]+$`) naming a section of the rclone config file. When omitted,
the server SHALL resolve in this order: `RCLONE_REMOTE` env, then the
`remote` field of `~/.config/google-workspace/.rclone-config.json`, then the
single remote defined in the config file. If the config defines several
remotes and no source selects one, the call SHALL fail with a UserError
listing the available remote names.

#### Scenario: Explicit remote wins
- **WHEN** a tool is called with `remote: "gdrive-team"` and that section exists in the rclone config
- **THEN** the operation targets `gdrive-team:` regardless of env or config-file defaults

#### Scenario: Single remote is the default
- **WHEN** no `remote` param, env, or config-file field is present and the config defines exactly one remote
- **THEN** that remote is used

#### Scenario: Ambiguous default fails listing names
- **WHEN** no source selects a remote and the config defines more than one
- **THEN** the call fails naming the available remotes and asking for the `remote` parameter, without any rclone execution

#### Scenario: Unknown remote is rejected before execution
- **WHEN** the requested or defaulted remote is not a section of the rclone config
- **THEN** the call fails naming the available remotes and `rclone` is never executed

### Requirement: Shell-free rclone execution with exact file semantics

The server SHALL execute rclone via `execFile` with an argv array (no shell
string interpolation). Path arguments SHALL each remain a single argv element
even when they contain spaces or shell metacharacters. Single-file transfer
and deletion SHALL use `copyto`/`deletefile` so the destination path is the
exact file, not a directory.

#### Scenario: Metacharacters in paths stay one argv element
- **WHEN** `upload` is called with a `srcPath` containing spaces and `$(...)`
- **THEN** the built argv contains that path as one element and no shell interprets it

#### Scenario: Upload destination is the exact file path
- **WHEN** `upload` runs with `remotePath: "docs/a.txt"`
- **THEN** rclone receives `copyto <srcPath> <remote>:docs/a.txt`

### Requirement: Credentials stay out of argv and logs

The server SHALL NOT pass `client_id`/`client_secret` as rclone CLI flags, SHALL
NOT include credential values in result or error text, and SHALL NOT inject
client credentials into the child environment: the remote section's own
`client_id`/`client_secret` in rclone.conf are the only source (plus whatever
the harness process env already carries, which rclone honors natively).
Forcing a client other than the token's issuer breaks refresh with
`unauthorized_client`, so no legacy OAuth JSON fallback exists.

#### Scenario: No injection ever
- **WHEN** a tool runs against a remote whose section defines `client_id`, or defines none
- **THEN** the child env is exactly the server process env and argv contains no credential values

#### Scenario: Errors never leak secrets
- **WHEN** rclone exits non-zero
- **THEN** the surfaced error contains rclone's stderr (bounded) and no credential values from config files

### Requirement: No startup side effects

Importing or starting the server SHALL NOT execute rclone, launch an
interactive `rclone config`, or fabricate verification output. Missing
binary or config SHALL surface as a per-call UserError naming what is missing.

#### Scenario: Missing config fails per call, not at boot
- **WHEN** the rclone config file does not exist and a tool is called
- **THEN** the server (already started) returns a UserError naming the expected config path

### Requirement: Canonical registration

The server SHALL be registered in the canonical MCP set under the name
`google-multi-workspace`, sourced from `shared/mcp/google-workspace-apps/`,
so installers and the publish pipeline treat it as the seventh stateless
viteMCP server.

#### Scenario: Canonical set includes the server
- **WHEN** `canonicalServers()` is evaluated
- **THEN** it contains `google-multi-workspace` pointing at `google-workspace-apps/server.js` in the global MCP destination
