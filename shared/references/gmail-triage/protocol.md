# gmail triage (gwscli, adapted)

> Provenance: adapted from `googleworkspace/cli` skill `gws-gmail-triage`
> (Apache-2.0). The community helper `gws gmail +triage` does not exist
> in the official CLI; its equivalent is `search_threads` with the
> summary view. Load `gwscli-shared` (adapted) for auth and safety rules.

## Usage

```bash
# Unread inbox summary (default triage)
gwscli gmail search_threads --query "is:unread in:inbox" --pageSize 20 --view THREAD_VIEW_SUMMARY

# By sender / larger mail (community --query example, adapted)
gwscli gmail search_threads --query "from:boss" --pageSize 5 --view THREAD_VIEW_SUMMARY
gwscli gmail search_threads --query "is:unread larger:5M" --pageSize 20 --view THREAD_VIEW_SUMMARY

# Next page
gwscli gmail search_threads --query "is:unread in:inbox" --pageSize 20 --pageToken <token> --view THREAD_VIEW_SUMMARY
```

## Mapping Notes

- Community `--max` (default 20, arbitrary) → official `--pageSize`
  (1–50, default 20). Paginate with `--pageToken` beyond 50.
- `--view THREAD_VIEW_SUMMARY` returns the community triage shape:
  most recent message per thread (sender, subject, date, snippet,
  labelIds) plus thread `messageCount`. Default/thread-minimal views
  include up to 5 messages per thread — heavier; use SUMMARY for triage,
  `THREAD_VIEW_IDS_ONLY` for cheap id harvesting.
- Community `--labels` flag → no equivalent; `labelIds` are already in
  the output. Use `gwscli gmail list_labels` to resolve names to IDs.
- Counts are **threads**, not messages. For exact per-sender unread
  **message** counts (e.g. "senders with >4 unread"), use the
  `google-multi-workspace` MCP `gmail_search_summary` instead — it
  fetches metadata per message with quota pacing.
- Negated queries still return a thread if ≥1 message matches.

## Tips

- Read-only — never modifies your mailbox.
- Empty `{}` output means zero matches, not an error.
- To act on a triaged item: `gwscli gmail get_message --messageId <id>`
  to read, `gwscli gmail trash_message --messageId <id>` to trash
  (confirm with the user first).
