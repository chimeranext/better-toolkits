# gmail (gwscli, adapted)

> Provenance: adapted from `googleworkspace/cli` skill `gws-gmail`
> (Apache-2.0) for the official `gwscli`. The original used the community
> `gws` Discovery surface (`gws gmail <resource> <method> --params/--json`),
> which does **not** exist in gwscli. The `gwscli` binary is required;
> the community `gws` binary is not. Load `gwscli-shared` (adapted) for
> auth and safety rules, and `gwscli` (packaged official skill) for
> headless rules. Verify every flag with
> `gwscli gmail <action> --help` — commands are discovered dynamically.

## Command Map (community → official)

| Community `gws` | Official `gwscli` |
|---|---|
| `users.messages.list` / `threads.list` | `gmail search_threads --query … --pageSize ≤50 --pageToken` |
| `users.messages.get` | `gmail get_message --messageId … --messageFormat …` |
| `users.threads.get` | `gmail get_thread …` |
| `users.labels.list/create` | `gmail list_labels` / `gmail create_label --displayName …` |
| `users.settings.filters.create/list` | `gmail create_filter …` / `gmail list_filters` |
| `+send` / `+reply` / `+forward` | `gmail send_message` / `gmail reply` / `gmail forward` |
| `+read` | `gmail get_message` (`PLAIN_TEXT` default, `MINIMAL`, `METADATA_ONLY`) |
| `+triage` | `gmail search_threads --view THREAD_VIEW_SUMMARY` (see gmail-triage) |
| drafts | `gmail list_drafts/get_draft/create_draft/update_draft` |
| spam/unspam, labels per message | `gmail mark_message_spam`, `unmark_message_spam`, `label_message`, `unlabel_message`, `update_message_labels` |

## Known Gaps (no official equivalent)

- **`getProfile`** — no `gwscli gmail` equivalent. Use
  `gwscli auth status` (shows profile only if `userinfo.profile` was
  granted, e.g. via `people get_user_profile`).
- **Bulk label/trash by id list (`batchModify`)** — no batch action.
  Trash/label one message at a time (`trash_message --messageId …`,
  `update_message_labels …`). For hundreds of ids, prefer the
  `google-multi-workspace` MCP (`gmail_search_summary` +
  `gmail_trash_messages`: batchModify, 50 quota units per 1,000 ids,
  minute-quota pacing built in).
- **`watch` / `history`** — not in the curated official surface.
- **`attachments.get`** — no direct action; `get_message` returns
  attachment metadata in its payload formats.

## Examples (verified against `--help`)

```bash
# Search (threads; ≤5 messages/thread in MINIMAL view, 1 in SUMMARY view)
gwscli gmail search_threads --query "from:forms@notifications-dapta.ai is:unread" --pageSize 20
gwscli gmail search_threads --query "larger:10M" --pageSize 50 --view THREAD_VIEW_IDS_ONLY

# Read one message (metadata-lite or full text)
gwscli gmail get_message --messageId <id> --messageFormat MINIMAL
gwscli gmail get_message --messageId <id> --messageFormat PLAIN_TEXT

# Move one message to Trash (sensitive action: confirm with the user first)
gwscli gmail trash_message --messageId <id>

# Labels
gwscli gmail list_labels
gwscli gmail create_label --displayName "Receipts"
```

## Quota Notes

Gmail REST budgets apply (6,000 units/min/user): `search_threads` is a
paginated list (pageSize ≤ 50), metadata reads are cheaper than full
formats. For bulk audits use the MCP summary tool instead of looping
`get_message` per id.
