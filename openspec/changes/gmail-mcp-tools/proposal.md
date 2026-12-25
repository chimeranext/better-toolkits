# Proposal

## Why

The `google-multi-workspace` MCP server only operates Google Drive through
rclone (five tools: `upload`, `list`, `download`, `delete`, `mkdir`). It has
no Gmail capability, so an agent cannot read, count, or clean mailbox
messages through the MCP.

Browser automation is not a safe substitute. On 2026-12-14 Google rejected
sign-in from the automated Chrome profile with "browser not secure / automated
testing software is controlling Chrome". Retrying with stealth flags would
hide a rejected signal instead of fixing the cause.

Concrete need that exposed the gap: a Gmail account is over its storage quota
(17.01 GB used of 17 GB) and stops receiving mail if the quota stays full.
Cleanup needs exact evidence first: counts by query, by sender, and by size,
then moving reviewed message batches to Trash. The Gmail API provides list,
get, and trash operations for exactly this, with per-user OAuth consent in a
normal browser.

## What Changes

- Add `shared/mcp/google-workspace-apps/gmail.js`: pure helpers (header
  parse, size summary by sender, id chunking, trash request body, token path
  resolution) plus a client factory built on the official `googleapis`
  package. No network call runs at import time.
- Register seven Gmail tools in `server.js`:
  - `gmail_profile` — account address, message and thread totals.
  - `gmail_list_messages` — Gmail search query with paging (`q`,
    `maxResults`, `pageToken`).
  - `gmail_get_message` — metadata headers, labels, snippet, size estimate.
  - `gmail_search_summary` — bounded audit over a query: count, total size,
    counts and sizes by sender, largest messages first.
  - `gmail_trash_messages` — move an explicit id list to Trash in batches.
  - `gmail_create_label` — get-or-create a label by name (idempotent).
  - `gmail_label_messages` — apply a label to an explicit id list,
    optionally removing INBOX to relocate without deleting.
- Add `gmail-auth.mjs`, a local setup CLI: it starts a loopback listener,
  opens the Google consent page in the user's normal browser, exchanges the
  code, and stores the refresh token under
  `~/.config/google-workspace/gmail-tokens/<account>.json` with mode `0600`.
  Scope requested: `https://www.googleapis.com/auth/gmail.modify`.
- Add the `googleapis` dependency and unit tests (`test/gmail.test.js`, no
  network, fake client injected).
- Document setup and the safety model in the folder `README.md`: audit
  first, trash only explicit approved id batches, permanent deletion is not
  exposed, and quota frees only after the user empties Trash.

## Capabilities

### New Capabilities
- `google-multi-workspace-gmail`: Gmail read, audit, and trash operations
  through the Gmail API with per-account OAuth tokens stored outside the
  repo.

### Modified Capabilities
- `google-multi-workspace`: the same server gains Gmail tools next to the
  Drive tools; Drive behavior and remote resolution do not change.

## Impact

- Code: `shared/mcp/google-workspace-apps/server.js`, new `gmail.js` and
  `gmail-auth.mjs`, `package.json` + lockfile, new `test/gmail.test.js`,
  `README.md`.
- Runtime: new dependency `googleapis`. Users run the setup CLI once per
  account and complete Google consent in their own browser. No credential
  value enters the repo, argv, logs, or the MCP config file.
- Safety: no send, no permanent delete, no label management in this change.
  Trash moves are reversible from the Gmail Trash folder for 30 days.
