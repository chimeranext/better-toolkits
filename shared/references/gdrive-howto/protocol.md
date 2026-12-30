# drive (gwscli, adapted)

> Provenance: adapted from `googleworkspace/cli` skill `gws-drive`
> (Apache-2.0) for the official `gwscli`. The original used the community
> Discovery surface (`gws drive <resource> <method> --params/--json`);
> gwscli instead exposes curated verbs. Load `gwscli-shared` (adapted) for
> auth/safety. Verify flags with `gwscli drive <action> --help` and
> `--schema` — discovery is dynamic.

## Command Map (community → official)

| Community `gws` | Official `gwscli` |
|---|---|
| `files.list` | `drive search_files --query …` or `drive list_recent_files …` |
| `files.get` | `drive get_file_metadata …` |
| `files.create` (upload) | `drive create_file --filePath … --title …` |
| download / export | `drive download_file_content … --destinationPath …` |
| content read | `drive read_file_content …` (plain text/Markdown out — do not `jq`) |
| `files.copy/update` | `drive copy_file` / `drive update_file` |
| `files.delete` | `drive trash_file …` (trash, not permanent delete) |
| permissions/share | `drive get_file_permissions` / `drive share_file` |
| revisions | `drive list_file_revisions` / `drive upload_file_revision` |
| comments | `drive add_comment_reply` / `drive resolve_comment_thread` |
| drives.list | `drive list_shared_drives` / `drive get_shared_drive_metadata` |

## Examples (verified against `--help` and the official guide)

```bash
# Search with the structured query syntax (single-quoted values)
gwscli drive search_files --query "mimeType contains 'video/'" --pageSize 20
gwscli drive search_files --query "owner = 'me' and trashed = false" --excludeContentSnippets

# Recent files (orderBy: recency | lastModified | lastModifiedByMe)
gwscli drive list_recent_files --pageSize 10 --excludeContentSnippets

# Metadata without content snippets (token economy)
gwscli drive search_files --query "title contains 'report'" --snippetVerbosity MINIMAL

# Upload / download
gwscli drive create_file --filePath="./report.pdf" --title="Quarterly Report"
gwscli drive download_file_content --fileId="<id>" --destinationPath="./report.pdf"
```

## Known Gaps

- **No size ordering:** `search_files --orderBy` accepts only
  `modifiedTime` / `viewedByMeTime`; `list_recent_files` accepts
  `recency` / `lastModified` / `lastModifiedByMe`. There is no
  `quotaBytesUsed desc` equivalent — see `gdrive-recipe-find-large-files`
  (adapted) for the workaround and its limits.
- No `--params`/`--json` raw Discovery passthrough, no `--page-all`:
  paginate explicitly with `--pageToken` where listed.
- Duplicate results can occur across `search_files` page boundaries.
