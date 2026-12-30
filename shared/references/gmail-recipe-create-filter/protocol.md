# Create a Gmail Filter (gwscli, adapted)

> Provenance: adapted from `googleworkspace/cli` recipe
> `gmail-recipe-create-filter` (Apache-2.0). The original used community
> Discovery calls (`users labels create`, `users settings filters
> create` with `--params`/`--json`); the official equivalents are
> `list_labels`, `create_label`, `create_filter`, and `list_filters`.
> Load `gwscli-shared` (adapted) first. `create_filter` is a write action:
> confirm the exact criteria/action with the user before running.

## Steps (verified against `--help`)

1. List existing labels:

```bash
gwscli gmail list_labels
```

2. Create the target label if needed (capture its ID from the output;
   confirm the field name with `gwscli gmail create_label --schema`):

```bash
gwscli gmail create_label --displayName "Receipts"
```

3. Create the filter. `criteria` and `action` are JSON strings.
   Dedicated criteria fields: `from`, `to`, `subject`, `hasAttachment`,
   `size` + `sizeComparison`, `containWords` (OR-matched),
   `doesNotContainWords`; or `query` (Gmail search syntax) — `query` is
   mutually exclusive with `containWords`/`doesNotContainWords`.
   In `action`, use label **IDs** (`addLabelIds`/`removeLabelIds`);
   removing `INBOX` auto-archives. A filter can add at most one user
   label and one `CATEGORY_*` label.

```bash
gwscli gmail create_filter \
  --criteria '{"from":"receipts@example.com"}' \
  --action '{"addLabelIds":["<LABEL_ID>"],"removeLabelIds":["INBOX"]}'
```

4. Verify:

```bash
gwscli gmail list_filters --pageSize 20
```

## Notes

- Size-based criteria (the Gmail UI "create filter" dialog pattern):
  use `{"query":"from:forms@notifications-dapta.ai larger:5M"}` when
  sub-fields cannot express the condition, or
  `{"from":"…","size":5242880,"sizeComparison":"LARGER"}` — confirm
  enum spelling with `gwscli gmail create_filter --help` (dynamic).
- Filters apply to incoming mail; they do not retroactively clean the
  inbox. For existing mail use `gmail_search_summary` +
  `gmail_trash_messages` (google-multi-workspace MCP) with user-approved
  id batches.
